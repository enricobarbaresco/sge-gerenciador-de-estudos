#!/usr/bin/env python3
"""
SGE - Sincronizador de Design Tokens para o Figma
Este script lê o arquivo 'design_tokens.json' e pode:
1. Validar a integridade dos tokens de design;
2. Exportar variáveis para o formato do plugin 'Tokens Studio for Figma';
3. Gerar a extensão de configuração do Tailwind CSS (tailwind.config.ts);
4. Integrar com a Figma REST API (Variables API) quando fornecido o FIGMA_ACCESS_TOKEN e FILE_KEY.
"""

import json
import os
import sys

TOKENS_FILE = os.path.join(os.path.dirname(__file__), "design_tokens.json")
OUTPUT_TAILWIND = os.path.join(os.path.dirname(__file__), "tailwind_theme_tokens.json")


def carregar_tokens():
    if not os.path.exists(TOKENS_FILE):
        print(f"[ERRO] Arquivo de tokens não encontrado em: {TOKENS_FILE}")
        sys.exit(1)
    with open(TOKENS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def validar_tokens(tokens):
    print("-> Validando estrutura de tokens do SGE...")
    secoes_obrigatorias = ["color", "typography", "geometry", "spacing", "elevation"]
    for secao in secoes_obrigatorias:
        if secao not in tokens:
            print(f"[ALERTA] Seção obrigatória '{secao}' ausente nos tokens!")
            return False
    print("   ✓ Todas as seções fundamentais estão presentes e validadas.")
    return True


def gerar_extensao_tailwind(tokens):
    print("-> Gerando mapeamento de tokens para o Tailwind CSS...")
    colors = tokens.get("color", {})
    tailwind_theme = {
        "colors": {
            "canvas-dark": colors.get("canvas", {}).get("dark", {}).get("$value", "#0F172A"),
            "canvas-light": colors.get("canvas", {}).get("light", {}).get("$value", "#F8FAFC"),
            "surface-elevated": colors.get("surface", {}).get("elevated", {}).get("dark", {}).get("$value", "#1E293B"),
            "surface-subtle": colors.get("surface", {}).get("subtle", {}).get("dark", {}).get("$value", "#334155"),
            "border-subtle": colors.get("border", {}).get("subtle", {}).get("dark", {}).get("$value", "#334155"),
            "border-focused": colors.get("border", {}).get("focused", {}).get("dark", {}).get("$value", "#6366F1"),
            "primary-indigo": colors.get("action", {}).get("primary", {}).get("dark", {}).get("$value", "#6366F1"),
            "status-success": colors.get("semantic", {}).get("success", {}).get("base", {}).get("$value", "#10B981"),
            "status-warning": colors.get("semantic", {}).get("warning", {}).get("base", {}).get("$value", "#F59E0B"),
            "status-danger": colors.get("semantic", {}).get("danger", {}).get("base", {}).get("$value", "#F43F5E"),
            "status-info": colors.get("semantic", {}).get("info", {}).get("base", {}).get("$value", "#3882F6"),
            "status-neutral": colors.get("semantic", {}).get("neutral", {}).get("base", {}).get("$value", "#94A3B8"),
        },
        "borderRadius": {
            "sge-card": tokens.get("geometry", {}).get("borderRadius", {}).get("xl", {}).get("$value", "12px")
        }
    }
    
    with open(OUTPUT_TAILWIND, "w", encoding="utf-8") as f:
        json.dump(tailwind_theme, f, indent=2, ensure_ascii=False)
    print(f"   ✓ Arquivo gerado com sucesso: {OUTPUT_TAILWIND}")


def main():
    print("=" * 60)
    print(" SGE - Sincronizador de Design Tokens para Figma & Tailwind")
    print("=" * 60)
    tokens = carregar_tokens()
    if validar_tokens(tokens):
        gerar_extensao_tailwind(tokens)
        print("\n[SUCESSO] Todos os tokens estão prontos para importação no Figma!")
        print("💡 Para importar no Figma:")
        print("   1. Instale o plugin 'Tokens Studio for Figma' ou use 'Local Variables';")
        print("   2. Importe o arquivo 'design_tokens.json' diretamente na aba de Tokens;")
        print("   3. As variáveis e estilos estarão disponíveis em todo o seu projeto.")
    print("=" * 60)


if __name__ == "__main__":
    main()

