# Daluga - Documentação de Desenvolvimento do Aplicativo

Este documento detalha o processo de especificação, design, arquitetura de software e implementação do aplicativo **Daluga** — uma solução moderna, minimalista e altamente responsiva para gestão de listas e produtividade, estilizada com uma estética de "calma energizada" (*energized calm*).

---

## 🎨 1. Conceito Visual & Design System

O design do Daluga foi planejado para reduzir a fadiga cognitiva (*calma*) e ao mesmo tempo inspirar momentum e ação (*energizada*). 

### 🌈 Paleta de Cores
O aplicativo suporta alternância fluida entre o **Modo Escuro (Dark Mode)** e o **Modo Claro (Light Mode)**:
- **Primary (Roxo Noturno / Elétrico):** `#6d23f9` (RGB: `109, 35, 249`). Inspira criatividade e foco profundo. Usado para o fluxo da marca e botões de chamada primários.
- **Secondary (Ciano Elétrico / Azul):** `#00e3fd` (RGB: `0, 227, 253`). Traz dinamismo e clareza. Usado para destaques, checkbox preenchido e barras de progresso.
- **Backgrounds:**
  - *Light Mode:* Soft Off-white (`#faf8ff`) com cartões em vidro translúcido (`rgba(255, 255, 255, 0.45)`).
  - *Dark Mode:* Azul Cósmico Negro (`#131b2e`) com cartões em vidro elevado profundo (`rgba(19, 27, 46, 0.55)`).

### ✍️ Tipografia
- **Títulos e Headings:** *Hanken Grotesk* (pesos 700 e 800) — Espaçamento de letras levemente condensado (`tracking-tight`) para criar um apelo geométrico e suíço contemporâneo.
- **Dados e Metadados:** *Geist* (pesos 400 e 500) — Fornece alta legibilidade para indicadores numéricos, contadores de tarefas e datas.
- **Micro-dados:** *JetBrains Mono* — Usado para elementos de código ou indicadores secundários com um apelo moderno e preciso.

---

## 🏗️ 2. Arquitetura de Software

Seguindo as melhores práticas modernas de desenvolvimento Web, adotamos uma arquitetura modular construída sobre **React 18**, **TypeScript**, **Vite** e **Tailwind CSS (v4)**.

```
/
├── index.html                   # Ponto de entrada do navegador, carrega fontes Google
├── metadata.json                # Metadados e permissões do aplicativo para o AI Studio
├── package.json                 # Declarações de dependências oficiais do ecossistema Node
├── tsconfig.json                # Configuração do compilador TypeScript seguro
├── vite.config.ts               # Bundler Vite e plugins
├── src/
│   ├── main.tsx                 # Renderização raiz do React DOM no elemento #root
│   ├── index.css                # Diretrizes globais de fontes, animações e Tailwind v4
│   ├── types.ts                 # Contratos de tipos estáticos das Listas, Itens e Usuários
│   ├── data.ts                  # Mock de dados pré-carregados estruturados e IDs únicos
│   ├── App.tsx                  # Orquestrador central: estados globais, localStorage e roteamento
│   └── components/
│       ├── Logo.tsx             # Logotipo vetorial responsivo customizado em SVG dinâmico
│       ├── LoginScreen.tsx      # Fluxo de login com senha visível e credenciais de testes
│       ├── RegisterScreen.tsx   # Cadastro de usuário com dupla validação de senha coerente
│       ├── DashboardScreen.tsx  # Grid de Listas bento, filtros de pesquisa, criação e exclusão
│       └── EditListScreen.tsx   # Edição refinada (Adicionar, In-place Edit, Excluir, Reordenar)
```

---

## 💻 3. Detalhamento das 4 Telas Implementadas

### 🔑 1ª Tela: Entrada / Login
Responsável por autorizar o usuário. Fornece uma interface limpa com um cartão flutuante em vidro (*glassmorphism*).
- **Recursos Chave:**
  - Inputs elegantes com ícones de `Mail` e `Lock` com contorno brilhante ao focar.
  - Alternador dinâmico de visibilidade de senha (ícones `Eye` / `EyeOff`).
  - Botão de login por conta Google simulado.
  - **Acesso rápido de teste com um clique** para carregar as credenciais:
    - **E-mail:** `martins_do_grau@hotmail.com`
    - **Senha:** `grau123`

### 📝 2ª Tela: Cadastro de Usuário
Permite expandir os usuários do Daluga coletando dados essenciais de login.
- **Recursos Chave:**
  - Campo de Nome Completo, E-mail, Senha e Confirmar Senha.
  - Indicador reativo de validade: compara as duas senhas em tempo real e exibe um status em verde ("As senhas combinam!") ou em laranja ("As senhas ainda são diferentes.").
  - Validação de tamanho mínimo de segurança (mínimo 6 caracteres).

### 📊 3ª Tela: Dashboard (Minhas Listas)
O ponto central do usuário para o gerenciamento de suas coleções.
- **Recursos Chave:**
  - **Menu Lateral Adaptativo (Sidebar) & Rodapé Mobile:** Excelente responsividade estruturada para telas grandes e touchpads mobile.
  - **Barra de Pesquisa de Listas:** Filtra as coleções reativamente conforme o usuário digita.
  - **Bento Grid de Listas:** Exibe os cartões correspondentes com seus respectivos ícones (Maleta, Carrinho, Capelo, Avião, Halteres) e cores gradientes.
  - **Contadores Reativos:** Exibe a quantidade total de listas, tarefas pendentes no geral e tarefas já completadas no topo da tela.
  - **Barra de Progresso Dinâmica:** Atualiza em tempo real a barra de progresso baseada na porcentagem de tarefas completadas na lista correspondente.
  - **Estatísticas Semanais e Upgrade:** Seção detalhada com indicador de aproveitamento simulado em círculo SVG de 75% e banner promocional.
  - **Modal de Criação de Lista:** O usuário pode clicar em "+ Nova Lista" ou "Criar Nova Lista" para abrir um modal amigável, definir o nome da nova lista, selecionar um ícone exclusivo e escolher uma das cores gradientes predefinidas do sistema de design.

### ⚙️ 4ª Tela: Detalhe e Edição de Itens da Lista
A prancha de trabalho detalhada para interagir fisicamente sobre as tarefas.
- **Recursos Chave:**
  - **Renomeação In-Place do Título da Lista:** Clicando no título da lista abre-se um input integrado para mudar o nome da lista instantaneamente.
  - **Inclusão Rápida:** Campo "Adicionar novo item..." focado na parte superior. Basta digitar e pressionar Enter ou clicar em "Adicionar" para incluí-lo na lista instantaneamente.
  - **Marcação Reativa:** Clicando na caixa de seleção (`checkbox`), a tarefa é imediatamente riscada (*line-through*) e tem sua opacidade reduzida, atualizando o progresso circular da lista em tempo real.
  - **Alteração de Conteúdo In-Place:** Clicando diretamente no texto da tarefa ou no ícone da caneta (`Edit`), o texto se transforma instantaneamente em uma caixa de texto focada. O usuário edita e pressiona Enter (ou desfoca o input) para salvar e reverter o campo em texto simples.
  - **Reordenação Física de Itens:** Utilizando os botões reativos de seta para Cima (`ArrowUp`) e para Baixo (`ArrowDown`), o usuário altera de forma simples e imediata o posicionamento das tarefas na lista.
  - **Exclusão Rápida:** Botão de lixeira (`Trash`) para remover facilmente o item correspondente.

---

## 💾 4. Persistência de Dados Inteligente

Para que o usuário sinta uma experiência de produção real, o aplicativo Daluga implementa persistência imediata usando o **`localStorage`** do navegador do usuário:
1. Quando a aplicação é carregada pela primeira vez, ela verifica o `localStorage` em busca de listas salvas. Se vazio, carrega a rica variedade de listas de demonstração iniciais pré-definidas em `data.ts`.
2. Qualquer interação (criar lista, renomear lista, adicionar tarefa, editar tarefa, alterar concluir, reordenar e excluir) sincroniza automaticamente a coleção inteira em JSON estático no `localStorage` por meio de um hook reativo `useEffect`.
3. A preferência do Modo de Aparência (Modo Escuro ou Modo Claro) e a sessão do Usuário Ativo também são mantidos permanentemente pelo `localStorage`.

---

## 🚀 5. Desenvolvido para Alta Responsividade

Toda a arquitetura visual do Daluga foi desenvolvida utilizando a filosofia *Mobile-First* do Tailwind CSS. 
- Em telas pequenas, as barras de menu se comprimem em um menu inferior horizontal adaptativo e as grades de cartões se ajustam fluidamente para 1 coluna vertical com alvos de clique amplos de no mínimo `44px`.
- Em telas grandes, o menu se expande na lateral esquerda com excelente ritmo visual e as listas ocupam bento grids dinâmicos de até 3 colunas de largura, promovendo excelente aproveitamento de espaço e escaneabilidade ideal.
