# SGE — Guia Prático de Importação e Prototipação no Figma
**Sistema de Gerenciamento de Estudos (SGE) | UI/UX & Design Ops**

Este guia orienta como carregar os tokens de design e montar a biblioteca no **Figma** a partir dos arquivos estruturados na pasta `prototipacao_figma/`.

---

## 1. Arquivos Gerados na Pasta `prototipacao_figma/`

| Arquivo | Descrição |
| :--- | :--- |
| [`design_tokens.json`](./design_tokens.json) | Especificação formal dos tokens (cores Dark Slate & Indigo, tipografia Inter, raios de 12px, elevações e espaçamentos no padrão W3C). |
| [`figma_component_tree.md`](./figma_component_tree.md) | Árvore completa de componentes atômicos, variantes, propriedades e especificações das telas. |
| [`ui_ux_specification.md`](./ui_ux_specification.md) | Especificação visual detalhada dos layouts, wireframes estruturados em ASCII e rastreabilidade com as regras de negócio. |
| [`figma_tokens_sync.py`](./figma_tokens_sync.py) | Script utilitário em Python para validação e geração automática de extensões para o Tailwind CSS. |
| [`prototype_viewer.html`](./prototype_viewer.html) | Protótipo interativo de alta fidelidade visual para testar instantaneamente no navegador. |

---

## 2. Como Importar os Design Tokens no Figma

### Opção A: Usando o Plugin "Tokens Studio for Figma" (Recomendado)
1. No Figma, abra o seu arquivo de projeto;
2. Pressione `Ctrl + /` (ou `Cmd + /`) e pesquise por **Tokens Studio for Figma**;
3. No painel do plugin, clique no botão de configurações (**Settings / Tools**) no rodapé;
4. Selecione **Load from file / Import**;
5. Escolha o arquivo [`design_tokens.json`](./design_tokens.json);
6. Pronto! Todas as cores (Dark Slate, Indigo, Emerald, Amber, Rose), tamanhos e raios (12px) estarão carregados como variáveis globais do projeto.

---

### Opção B: Usando as Variáveis Nativas do Figma (Local Variables)
1. No menu direito do Figma (quando nenhum objeto estiver selecionado), localize a seção **Local Variables** e clique no ícone de ajustes;
2. Crie uma coleção chamada `SGE System`:
   - **Colors:**
     - `Canvas/Dark`: `#0F172A`
     - `Surface/Elevated`: `#1E293B`
     - `Border/Subtle`: `#334155`
     - `Primary/Indigo`: `#6366F1`
     - `Status/Success`: `#10B981`
     - `Status/Warning`: `#F59E0B`
     - `Status/Critical`: `#F43F5E`
     - `Status/Info`: `#3882F6`
   - **Numbers (Geometry):**
     - `Radius/Card`: `12px` (rounded-xl)
     - `Radius/Pill`: `9999px`

---

## 3. Como Visualizar o Protótipo Interativo Instantaneamente

Para visualizar a interface em tempo real com as cores exatas, animações dos anéis circulares SVG, grade semanal e simulação do modal de exclusão em cascata:

1. Dê um duplo clique no arquivo [`prototype_viewer.html`](./prototype_viewer.html) no Windows Explorer; ou
2. Arraste-o para o Google Chrome, Edge ou navegador de sua preferência.

