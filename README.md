# InstaCollage

> Criador rápido e 100% local de colagens e carrosséis para Instagram (`4:5` e `9:16`).  
> Fast, 100% local Instagram collage & carousel maker (`4:5` and `9:16`).

---

## 🇧🇷 Português

### Funcionalidades

- **100% Local & Privado**: Todas as imagens são processadas no navegador (HTML5 Canvas) e salvas automaticamente no **IndexedDB** do seu dispositivo — nada é enviado para servidores externos.
- **Formatos prontos para Instagram**: Escolha entre **4:5** (Feed / Carrossel — até `2160×2700px`) e **9:16** (Stories / Reels — até `2160×3840px`).
- **Mosaicos de 1 a 6 fotos**: Dezenas de layouts prontos com pré-visualização visual.
- **Edição direta no espaço**:
  - Clique ou arraste imagens do computador diretamente para os espaços.
  - Arraste a foto dentro do espaço para ajustar o enquadramento (pan) e use o scroll ou barra inferior para zoom.
  - Arraste pelo botão **Trocar** para reordenar fotos entre espaços.
- **Espaçamento e Estilo**:
  - Espaço ajustável entre fotos (incluindo **zero espaço**).
  - Borda externa ajustável, cantos arredondados e cor de fundo personalizável.
  - Botão para aplicar o mesmo estilo em todas as telas do projeto.
  - Alternância de **Modo Claro / Modo Escuro** na barra superior.
- **Múltiplas Telas (Carrossel)**: Adicione, duplique, reordene ou remova telas, com alerta automático ao atingir **20 telas** (limite do carrossel do Instagram).
- **Exportação Local em Alta Qualidade**: Gere imagens em **JPG (95%)** ou **PNG** direto no navegador, baixando individualmente ou todas em um arquivo `.zip`.

---

## 🇺🇸 English

### Features

- **100% Local & Private**: All image processing runs in your browser via HTML5 Canvas, and projects/photos are auto-saved locally in **IndexedDB** — nothing is uploaded to external servers.
- **Instagram Aspect Ratios**: Choose **4:5** (Feed / Carousel — up to `2160×2700px`) or **9:16** (Stories / Reels — up to `2160×3840px`).
- **1 to 6 Photo Mosaics**: Curated grid & bento layouts with visual previews.
- **Direct Manipulation**:
  - Click or drag-and-drop image files onto any cell (supports multi-file auto-fill).
  - Drag inside a cell to pan, and scroll or use the floating bar to zoom (`1×`–`3×`).
  - Drag via the **Trocar** handle to swap photos between cells.
- **Spacing & Styling**: Adjustable photo gap (including **zero gap**), outer padding, corner radius, background color, and **Light / Dark Mode** toggle.
- **Multi-Screen Carousel**: Add, duplicate, reorder, and delete screens, with a visual alert at **20 screens**.
- **High-Quality Local Export**: Export individual slides or all slides as a `.zip` in **JPG (95%)** or **PNG**.

---

## Como rodar localmente / Running Locally

```bash
npm install
npm run dev
```

Build de produção / Production build:

```bash
npm run build
```
