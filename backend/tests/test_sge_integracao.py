import uuid

from fastapi.testclient import TestClient
import pytest

from app.main import app

client = TestClient(app)


def _criar_usuario_e_headers(prefixo: str) -> tuple[dict[str, str], dict]:
    """Registra um usuário temporário único e retorna (headers_bearer, payload_resposta)."""
    sufixo = uuid.uuid4().hex[:10]
    res = client.post(
        "/auth/cadastro",
        json={
            "nome": f"Usuario {prefixo}",
            "email": f"{prefixo}_{sufixo}@sge.test",
            "senha": "SenhaSegura123!",
        },
    )
    assert res.status_code == 201, res.text
    dados = res.json()
    headers = {"Authorization": f"Bearer {dados['access_token']}"}
    return headers, dados


def _remover_usuario(headers: dict[str, str]) -> None:
    """Remove o usuário temporário (limpando em cascata todos os seus dados)."""
    client.delete("/perfis/me", headers=headers)


@pytest.fixture
def usuario_a():
    headers, dados = _criar_usuario_e_headers("a")
    try:
        yield headers, dados
    finally:
        _remover_usuario(headers)


@pytest.fixture
def usuario_b():
    headers, dados = _criar_usuario_e_headers("b")
    try:
        yield headers, dados
    finally:
        _remover_usuario(headers)


def test_health_check():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "database": "connected"}


def test_autenticacao_cadastro_login_e_bloqueios(usuario_a):
    headers_a, dados_a = usuario_a
    email_a = dados_a["perfil"]["email"]

    # Acesso sem token deve retornar 401
    assert client.get("/cursos/").status_code == 401
    assert client.get("/auth/me").status_code == 401

    # /auth/me com token válido retorna dados do usuário
    me = client.get("/auth/me", headers=headers_a)
    assert me.status_code == 200
    assert me.json()["email"] == email_a

    # Cadastro duplicado deve retornar 409
    dup = client.post(
        "/auth/cadastro",
        json={"nome": "Duplicado", "email": email_a, "senha": "SenhaSegura123!"},
    )
    assert dup.status_code == 409

    # Login com senha errada deve retornar 401
    bad_login = client.post(
        "/auth/login",
        json={"email": email_a, "senha": "SenhaErrada"},
    )
    assert bad_login.status_code == 401

    # Login com senha correta deve retornar 200 e token
    ok_login = client.post(
        "/auth/login",
        json={"email": email_a, "senha": "SenhaSegura123!"},
    )
    assert ok_login.status_code == 200
    assert "access_token" in ok_login.json()


def test_isolamento_entre_usuarios(usuario_a, usuario_b):
    headers_a, _ = usuario_a
    headers_b, _ = usuario_b

    # Usuário A cria curso e item semanal
    curso_res = client.post(
        "/cursos/",
        headers=headers_a,
        json={"nome": "Curso Privado A"},
    )
    assert curso_res.status_code == 201
    curso_id = curso_res.json()["id"]

    item_res = client.post(
        "/itens-semanais/",
        headers=headers_a,
        json={"titulo": "Estudar JWT", "dia_semana": "Segunda"},
    )
    assert item_res.status_code == 201
    item_id = item_res.json()["id"]

    # Usuário B não pode listar, ler, editar ou deletar dados do Usuário A
    assert client.get(f"/cursos/{curso_id}", headers=headers_b).status_code == 404
    assert client.delete(f"/cursos/{curso_id}", headers=headers_b).status_code == 404
    assert client.get(f"/itens-semanais/{item_id}", headers=headers_b).status_code == 404
    assert (
        client.patch(f"/itens-semanais/{item_id}/toggle", headers=headers_b).status_code
        == 404
    )
    assert all(c["id"] != curso_id for c in client.get("/cursos/", headers=headers_b).json())


def test_regras_progresso_datas_vinculos_e_cascata(usuario_a):
    headers, _ = usuario_a

    # Regra de datas: data_termino < data_inicio deve falhar (422)
    curso_invalido = client.post(
        "/cursos/",
        headers=headers,
        json={
            "nome": "Curso Datas Inválidas",
            "data_inicio": "2026-10-10",
            "data_termino": "2026-10-01",
        },
    )
    assert curso_invalido.status_code == 422

    # Cria curso válido
    curso_id = client.post(
        "/cursos/",
        headers=headers,
        json={"nome": "Engenharia de Software"},
    ).json()["id"]

    # Cria duas disciplinas
    disc1_id = client.post(
        "/disciplinas/",
        headers=headers,
        json={"curso_id": curso_id, "nome": "Banco de Dados"},
    ).json()["id"]
    disc2_id = client.post(
        "/disciplinas/",
        headers=headers,
        json={"curso_id": curso_id, "nome": "Algoritmos"},
    ).json()["id"]

    # Cria 2 temas na disciplina 1 e 1 tema na disciplina 2
    t1_id = client.post(
        "/temas/",
        headers=headers,
        json={"disciplina_id": disc1_id, "nome": "MER"},
    ).json()["id"]
    t2_id = client.post(
        "/temas/",
        headers=headers,
        json={"disciplina_id": disc1_id, "nome": "SQL"},
    ).json()["id"]
    t_outra_id = client.post(
        "/temas/",
        headers=headers,
        json={"disciplina_id": disc2_id, "nome": "Ordenação"},
    ).json()["id"]

    # Progresso inicial deve ser 0% ("Não Iniciado")
    prog_disc1 = client.get(
        f"/disciplinas/{disc1_id}/progresso", headers=headers
    ).json()
    assert float(prog_disc1["progresso"]) == 0.0
    assert prog_disc1["status"] == "Não Iniciado"

    # Conclui 1 de 2 temas -> Disciplina 1 = 50%, Curso = 25% ("Em Andamento")
    assert client.patch(f"/temas/{t1_id}/toggle", headers=headers).status_code == 200
    prog_disc1 = client.get(
        f"/disciplinas/{disc1_id}/progresso", headers=headers
    ).json()
    assert float(prog_disc1["progresso"]) == 50.0
    assert prog_disc1["status"] == "Em Andamento"

    prog_curso = client.get(f"/cursos/{curso_id}/progresso", headers=headers).json()
    assert float(prog_curso["progresso"]) == 25.0
    assert prog_curso["status"] == "Em Andamento"

    # Conclui todos os temas restantes -> Curso = 100% ("Concluído")
    client.patch(f"/temas/{t2_id}/toggle", headers=headers)
    client.patch(f"/temas/{t_outra_id}/toggle", headers=headers)
    prog_curso = client.get(f"/cursos/{curso_id}/progresso", headers=headers).json()
    assert float(prog_curso["progresso"]) == 100.0
    assert prog_curso["status"] == "Concluído"

    # Regra de vínculo N:N: trabalho da disc1 não pode vincular tema da disc2 (400)
    trab_invalido = client.post(
        "/trabalhos/",
        headers=headers,
        json={
            "disciplina_id": disc1_id,
            "nome": "Trabalho Inválido",
            "data_entrega": "2026-12-30",
            "tema_ids": [t_outra_id],
        },
    )
    assert trab_invalido.status_code == 400

    # Trabalho com tema da mesma disciplina deve funcionar (201)
    trab_ok = client.post(
        "/trabalhos/",
        headers=headers,
        json={
            "disciplina_id": disc1_id,
            "nome": "Trabalho MER",
            "data_entrega": "2026-12-30",
            "tema_ids": [t1_id],
        },
    )
    assert trab_ok.status_code == 201
    assert len(trab_ok.json()["temas"]) == 1

    # Exclusão em cascata: deletar o curso remove disciplinas e temas vinculados
    assert client.delete(f"/cursos/{curso_id}", headers=headers).status_code == 204
    assert client.get(f"/disciplinas/{disc1_id}", headers=headers).status_code == 404
    assert client.get(f"/temas/{t1_id}", headers=headers).status_code == 404
