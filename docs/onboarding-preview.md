# Cadastro adaptativo — prévia para adultos

O fluxo está disponível na branch `ui-rework`, exclusivamente com
`NEXT_PUBLIC_UI_PREVIEW=true` (`npm run dev:ui`). Comece em `/register`.
O cadastro real, o schema do banco e as regras de aprovação não foram alterados.

## Percurso

`/register` → `/onboarding` → `/minha-jornada` → `/pending`.

O cadastro simula nome, usuário, e-mail e senha usando as regras existentes.
Somente nome e usuário entram no estado compartilhado. E-mail e senha são
limpos do formulário antes da navegação. Nenhuma conta é criada.

O questionário possui cinco etapas comuns: objetivo, perfil, rotina,
preferências e revisão. Interesse em treinos acrescenta movimento; interesse
em alimentação acrescenta organização alimentar. Há cinco a sete etapas,
com componentes de seleção e campos reutilizados.

- Objetivo: uma prioridade e uma ou mais categorias existentes.
- Perfil: idade inteira de 18 a 120 anos; peso, altura e BF opcionais.
  Informar BF exige selecionar o método, incluindo a opção de método desconhecido.
- Rotina: dias disponíveis, tempo por atividade, rotina de trabalho/estudo e
  frequência atual de exercícios, incluindo zero.
- Movimento: experiência, local, recursos opcionais e opção de excluir esforço
  físico. Não coleta diagnósticos nem define exercícios ou intensidade.
- Alimentação: tempo para preparar refeições e dificuldade de organização.
  Não define alimentos, calorias, macros ou dietas.
- Preferências: atividades aceitas, atividades evitadas e dificuldade principal.
- Revisão: resumo com edição de cada seção.

Excluir uma categoria descarta as respostas dependentes e suas atividades
aceitas/evitadas. Limpar BF descarta o método. Mudar o local de movimento limpa
os recursos anteriormente informados. Qualquer mudança nas respostas invalida
uma jornada anterior; ela precisa ser montada novamente.

## Seleção dos desafios

`lib/preview/onboarding.ts` concentra os tipos, ramificações, validação e regras.
O catálogo possui 12 exemplos: três em cada categoria — treinos, alimentação,
leitura e bem-estar. Ele é próprio do mockup e não altera os desafios do grupo.

A seleção exige um perfil válido. Primeiro filtra categoria, atividades,
exclusões, tempo, local, experiência e limitação de esforço. Preparar uma
refeição também respeita o tempo informado para preparo. Registrar um treino
existente exige rotina regular e frequência atual maior que zero.

Entre as opções compatíveis, a prioridade principal pesa mais que a dificuldade;
a organização alimentar desempata suas alternativas. A ordem do catálogo
resolve empates restantes. Não há inferências a partir de peso, altura ou BF.

A jornada contém até três desafios, sem duplicação, com os dias escolhidos na
rotina. O usuário pode trocar por outra opção compatível, remover, recompor
as sugestões e ajustar individualmente os dias. Desafios sem dias impedem a
continuação. Sem resultados compatíveis, a tela oferece revisar as escolhas.
Os exemplos não constituem orientações clínicas nem possuem fontes acadêmicas
fictícias. Não há uso de IA nesta etapa.

## Estado e limites

O estado fica apenas em memória no layout compartilhado da autenticação.
Atualizar a página ou sair desse layout apaga os dados; não há localStorage,
sessionStorage, cookies ou chamadas de API para salvar o onboarding. As
preferências de aparência continuam usando o armazenamento já existente.
Acesso direto ao questionário/jornada sem cadastro oferece reiniciar.

Menores de 18 anos não avançam no perfil. Trata-se de um estado demonstrativo,
não de um mecanismo de aferição de idade de produção. As novas rotas retornam
`notFound()` fora do modo UI, mantendo a proteção existente do proxy.

O resultado é uma página interativa, sem PDF. Não cria inscrições nos desafios,
check-ins, XP ou publicações. Continuar leva à tela de aprovação existente.
A futura geração por usuário com IA e fontes aprovadas ainda não foi integrada.

## Verificação

```bash
npm run test:onboarding
npm run test:appearance
npx tsc --noEmit --incremental false
npm run build:ui
npm run lint
```

Os testes de regras cobrem ramificações, descarte de respostas ocultas, idade,
BF opcional, validação, disponibilidade, exclusões, prioridade, independência
das medidas e ausência de correspondências. Use Node 24, como nos testes de
aparência existentes.

No navegador foram exercitados os percursos de bem-estar, movimento,
alimentação e ambos; revisão que remove ramificações; troca, remoção e
recomposição; dias individuais; reinício após recarga; ausência de gravação
no armazenamento e de POST; menores de idade; BF e método; navegação até a
aprovação. Todas as etapas foram verificadas entre 320 e 1440 px, e o resultado
também em 1920 px, sem overflow horizontal. Seleções por teclado, foco ao
avançar e prévias de tema escuro/saturado com cancelamento foram exercitadas.

O build UI, o TypeScript, os 12 testes de onboarding e os seis testes de
aparência passaram. Os percursos e verificações de teclado/temas também foram
repetidos no servidor da versão compilada. A validação usou as dependências
locais já instaladas (Next 16.2.6); o lockfile aponta Next 16.4.6. Não foi
feita reinstalação de dependências nesta entrega.

O lint dos arquivos desta alteração passa. O lint geral mantém sete erros
anteriores de `react-hooks/set-state-in-effect` e um aviso de
`react-hooks/incompatible-library`, detalhados em `frontend-review.md`.

## Correções de comportamento visual

A revisão no navegador reproduziu sobreposição do menu flutuante ao botão
Continuar, etapas fora da área visível após avançar, título comprimido no
cadastro entre 721 e 960 px e menu cortado em janelas baixas.

- Nas três telas do fluxo, o seletor de telas fica no cabeçalho, sem duplicar
  o menu global ou cobrir campos e ações durante a rolagem. O painel tem altura
  limitada à janela, rolagem própria, fechamento por Escape e clique externo.
- Avançar ou voltar devolve a página ao topo, preserva o foco no título e
  revela a etapa atual na faixa horizontal, inclusive após redimensionar.
- O cadastro passa para uma coluna até 960 px, sem estreitar o texto ao lado
  do formulário. A largura máxima permanece contínua no breakpoint de 720 px.
- Campos usam texto de 16 px; rótulos, descrições e ações ganharam legibilidade.
  As opções e ações do formulário têm altura mínima de 44 px e foco visível.
- Os dias ficam em sete colunas. Ações do formulário ficam empilhadas em telas
  estreitas; o rodapé não precisa mais reservar espaço para um botão flutuante.

A regressão visual cobriu 16 larguras entre 320 e 1920 px, incluindo os limites
720/721, 959/960/961 e 1140/1141. Foram exercitados nome de 100 caracteres,
janela reduzida equivalente ao espaço de layout em zoom de 200%, paisagem de
844 × 320, rolagem, campos inválidos, etapas condicionais, teclado e temas.
As medições confirmaram ausência de sobreposição do seletor fechado às ações,
etapa ativa visível e painel do seletor contido na janela. A verificação foi
feita em Chromium; não representa teste em dispositivos físicos ou Safari.
