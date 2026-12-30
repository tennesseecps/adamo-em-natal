# Adamo em Natal - Estado do projeto

## 1. Identificacao

- Projeto: Adamo em Natal - Verao 2026/2027.
- Repositorio: https://github.com/tennesseecps/adamo-em-natal
- Branch unica: main.
- Diretorio local: E:\git\adamo-em-natal
- Visibilidade do repositorio: publica.
- Desenvolvedor: unico.
- Natureza: projeto pessoal de curta duracao.

## 2. Objetivo

Criar um guia turistico responsivo, mobile-first,
para apresentar experiencias turisticas em Natal
e arredores e organizar colaborativamente a visita.

Periodo da visita: 29/12/2026 a 08/01/2027.
Dias completos de atividades: 30/12 a 07/01.

Inventario inicial:
- 15 categorias pesquisadas.
- 182 opcoes especificas.
- 8 atividades previamente decididas.

## 3. Fonte dos dados turisticos

Airtable:
- Base: Visita do Adamo - 2026/2027.
- Base ID: appWu40pogfBTz367.
- Tabela: Programacao.
- Table ID: tblpG98SG7d2HT6gv.

O Airtable e a fonte inicial do catalogo e da agenda.
Nao utilizar Airtable para persistencia de engenharia.

O catalogo publico pode ser exportado para JSON.
Informacoes privadas nao devem entrar no repositorio
publico nem nos arquivos estaticos publicados.

## 4. Arquitetura

- Frontend: React, Vite e TypeScript.
- Estilizacao: Tailwind CSS.
- Hospedagem frontend: GitHub Pages.
- Backend: Python e FastAPI.
- Banco colaborativo: SQLite.
- Execucao backend: Docker Compose.
- Hospedagem backend: servidor local dedicado a producao.
- Acesso externo: Cloudflare Named Tunnel existente.
- Deploy frontend: GitHub Actions.
- Deploy backend: PowerShell e Docker Compose.

Manter uma unica aplicacao backend.
Nao introduzir infraestrutura adicional sem necessidade.

O catalogo publico deve continuar acessivel quando
o backend local estiver indisponivel.

## 5. Ferramentas e responsabilidades

- ChatGPT Instant: desenvolvimento assistido.
- Conector GitHub: exclusivamente leitura.
- PowerShell: criacao, alteracao e execucao de arquivos.
- Git CLI: versionamento, commit e push.
- GitHub CLI: administracao do repositorio.
- VS Code: edicao e inspecao manual.
- Docker Compose: operacao do backend.
- GitHub Actions: publicacao automatizada.

Nao utilizar o conector GitHub para escrever arquivos,
realizar commits ou modificar o repositorio.

## 6. Regras obrigatorias de trabalho

### 6.1. Simplicidade

Projeto pessoal, de um unico desenvolvedor.

- Trabalhar exclusivamente na branch main.
- Priorizar entregas funcionais.
- Evitar gates e aprovacoes intermediarias.
- Nao criar checkpoints documentais independentes.
- Nao gerar relatorios extensos sem necessidade.
- Nao criar estruturas adicionais de governanca.
- Nao introduzir microservicos ou Kubernetes.
- Realizar testes proporcionais a cada alteracao.
- Corrigir problemas concretos, sem antecipar
  complexidade desnecessaria.

### 6.1.1. Comunicacao - regra imperativa

Durante etapas de execucao:
- Mensagens sucintas sobre o que sera feito.
- Informar resultados de forma objetiva.
- Evitar explicacoes e relatorios desnecessarios.

Quando houver questao que exija escolha do desenvolvedor:
- Usar explicitamente o marcador DECISAO ABERTA.
- Apresentar a questao e alternativas relevantes.
- Abrir espaco para discussao antes de implementar.

Nao interromper o fluxo por decisoes operacionais triviais.

### 6.2. PowerShell - regra imperativa

Todo comando PowerShell entregue ao desenvolvedor deve:

1. Estar integralmente dentro de um bloco & { ... }.
2. Possuir tratamento de excecoes.
3. Capturar a saida dos comandos executados.
4. Registrar tanto sucesso quanto falha.
5. Exibir o resultado completo no terminal.
6. Copiar automaticamente o resultado para a area
   de transferencia, inclusive quando houver falha.
7. Verificar LASTEXITCODE de executaveis externos.
8. Nao interpretar automaticamente stderr como falha.
9. Nao expor tokens, senhas ou outros segredos.

Utilizar try, catch e finally.
A copia para o clipboard deve ocorrer no finally.

Evitar entregar comandos avulsos fora desse padrao.

### 6.3. Persistencia de engenharia

A fonte unica da verdade e o repositorio GitHub.

Arquivos canonicos:
- docs/STATE.md: estado vigente, regras e roadmap.
- docs/JOURNAL.md: historico cronologico resumido.

Atualizar ambos junto aos commits de implementacao,
quando houver mudanca relevante de estado.

Preservar as entradas anteriores do JOURNAL.

Nao duplicar logs, codigo ou historico do Git.
Nao persistir estado de engenharia em Airtable,
memoria do ChatGPT ou outros sistemas como fonte oficial.

### 6.4. Retomada de trabalho

Ao iniciar nova conversa:
1. Ler docs/STATE.md pelo conector GitHub.
2. Identificar estado atual e proximo passo.
3. Consultar apenas os arquivos relevantes.
4. Ler JOURNAL.md somente quando necessario.

Nao reler integralmente o repositorio a cada interacao.

### 6.5. Fluxo de desenvolvimento

Definir funcionalidade -> gerar implementacao ->
executar localmente -> testar -> corrigir se necessario ->
atualizar estado -> commit -> push -> deploy.

Agrupar operacoes sempre que isso reduzir trabalho.

### 6.5.1. Continuidade e proporcionalidade

- GitHub e a fonte canonica do estado de engenharia.
- Em novas conversas, consultar primeiro STATE.md.
- Consultar JOURNAL.md e codigo apenas quando relevantes.
- Nao transportar historicos extensos entre conversas.
- Evitar releituras integrais e repetitivas do repositorio.
- Agrupar operacoes relacionadas em um unico comando.
- Reutilizar scripts, ambientes e infraestrutura existentes.
- Preservar implementacoes previamente validadas.
- Executar testes proporcionais ao escopo alterado.
- Evitar aprovacoes intermediarias para operacoes triviais.
- Usar DECISAO ABERTA somente para escolhas relevantes.
- Nao antecipar complexidade sem necessidade concreta.
- Persistir codigo e estado no mesmo commit funcional.
- Evitar commits exclusivamente burocraticos.
- Nao repetir testes caros quando os artefatos testados
  permanecem comprovadamente inalterados.
- Quando uma dependencia externa estiver indisponivel,
  preservar o trabalho aproveitavel e avancar em
  frentes independentes.
- Distinguir implementacao, validacao local, publicacao
  e verificacao funcional em producao.
- Nao declarar uma etapa concluida sem evidencia.
- Priorizar o produto utilizavel e o prazo da viagem.
- Manter o estado de retomada explicito no STATE.md.

### 6.6. Seguranca minima

- Credenciais exclusivamente fora do repositorio.
- Autenticacao para dados privados e operacoes de escrita.
- CORS restrito ao frontend autorizado.
- SQLite em armazenamento persistente.
- Backup simples dos dados colaborativos.
- Fotografias com direitos de uso adequados.

Nao criar uma frente independente de seguranca.
Incorporar os cuidados ao desenvolvimento.

## 7. Roadmap

### E01 - Inicializacao

- [x] E01.1 Criar repositorio e clone local.
- [x] E01.2 Criar estrutura e documentacao.
- [x] E01.3 Inicializar frontend.
- [x] E01.4 Configurar GitHub Actions e Pages.
- [x] E01.5 Realizar primeiro deploy.

### E02 - Dados e Airtable

- [ ] Importar inventario turistico.
- [ ] Estruturar categorias e atributos.
- [ ] Exportar catalogo publico.
- [ ] Criar mecanismo simples de sincronizacao.
- [ ] Identificar lacunas de informacao.

### E03 - Frontend e experiencia visual

- [ ] Definir identidade visual.
- [ ] Criar interface mobile-first.
- [ ] Implementar pagina inicial e navegacao.
- [ ] Implementar catalogo, pesquisa e filtros.
- [ ] Criar paginas individuais das experiencias.

### E04 - Enriquecimento editorial

- [ ] Fotografias.
- [ ] Descricoes e comentarios editoriais.
- [ ] Avaliacoes com fontes.
- [ ] Links oficiais e complementares.
- [ ] Mapas e localizacao.
- [ ] Destaques editoriais.

### E05 - Backend e infraestrutura

- [x] API FastAPI.
- [x] SQLite e persistencia.
- [x] Docker Compose.
- [x] Cloudflare Named Tunnel.
- [x] Autenticacao simples.
- [x] Integracao frontend/backend.

### E06 - Colaboracao

- [x] Identificacao dos participantes.
- [x] Votos e preferencias.
- [x] Favoritos.
- [x] Comentarios por experiencia.
- [ ] Ranking de interesses comuns.

### E07 - Programacao da viagem

- [ ] Agenda diaria.
- [ ] Distribuicao das atividades decididas.
- [ ] Propostas colaborativas.
- [ ] Controle de orcamento.
- [ ] Controle de reservas.
- [ ] Interface administrativa.

### E08 - Refinamentos opcionais

- [ ] Sugestoes de roteiros geograficos.
- [ ] Previsao meteorologica.
- [ ] Consulta de mares.
- [ ] Notificacoes.
- [ ] Album compartilhado.
- [ ] Diario da viagem.

## 8. Marcos de entrega

- MVP 1: E01-E03 - guia turistico publicado.
- MVP 2: E04 - enriquecimento editorial.
- MVP 3: E05-E06 - plataforma colaborativa.
- MVP 4: E07 - planejamento completo.
- E08: evolucao opcional.

As etapas nao sao gates rigidos.
Priorizar a disponibilizacao rapida do catalogo,
da agenda e das funcionalidades de votacao.

Nao bloquear a colaboracao pelo enriquecimento
editorial integral das 182 opcoes.

## 9. Scripts previstos

- scripts/dev.ps1: iniciar ambiente local.
- scripts/deploy.ps1: publicar alteracoes.
- scripts/sync.ps1: sincronizar catalogo.
- scripts/backup.ps1: backup do SQLite.

Criar esses scripts somente quando forem necessarios.

## 10. Estado atual

Data: 2026-12-21.

- E01.1 concluida.
- Repositorio publico criado.
- Clone local realizado.
- Branch main publicada.
- Commit inicial: 00dd6c1.
- E01.2: estrutura e documentacao inicializadas
  pelo commit que introduz este documento.

- E01.3 concluida: React, Vite, TypeScript e Tailwind.
- Build e lint aprovados.
- Pagina provisoria criada.

- E01.4 concluida: GitHub Pages e workflow configurados.

- E01.5 concluida: primeiro deploy aprovado.
- E01 integralmente concluida.
- GitHub Actions: success.
- Website e assets: HTTP 200.
- Workflow run: 50776980802.
- URL: https://tennesseecps.github.io/adamo-em-natal/

Estado inicial superado pelas entregas E02-E05.

### E02 - Decisoes e progresso

- Airtable: fonte original, importacao unica.
- JSON no GitHub: fonte oficial do catalogo.
- Sem sincronizacao permanente ou token Airtable.
- E02.1: inspecao concluida, 206 registros.
- E02.2: modelo de dados aprovado.
- E02.3A: 51 atividades, 5 categorias importadas.
- E02.3B: 70 atividades importadas; acumulado 121/182.
- E02.3C: 61 atividades importadas; acumulado 182/182.
- Catalogo: frontend/public/data/catalog.json.
- Enriquecimento editorial reservado para E04.
- Agenda privada excluida do catalogo publico.

- E02.3: importacao integral concluida.
- E02.4: sincronizacao permanente dispensada.
- E02.5: catalogo publico validado; 182 atividades em 15 categorias.

- E02: concluida.
- Catalogo publico identico ao arquivo local.
- Nenhuma dependencia do Airtable em runtime.

### E03 - Frontend mobile-first

- Direcao visual AB aprovada: tropical sofisticado e aplicativo contemporaneo.
- E03.1: sistema visual e componentes basicos implementados.
- Paleta: petroleo, turquesa, areia, marfim e coral.
- Tipografia nativa, sem fontes externas.
- Componentes: Button, Card, Tag, SectionHeading e EmptyState.
- E03.2: navegacao e pagina inicial implementadas e aprovadas visualmente.
- E03.3: catalogo, pesquisa e filtros implementados e aprovados funcionalmente.
- E03.4: paginas individuais e busca facetada implementadas e aprovadas funcionalmente.
- E03.5: validacao integrada e publicacao aprovadas.

- Navegacao por hash, sem biblioteca externa.
- Barra inferior mobile e navegacao horizontal desktop.
- Catalogo carregado dinamicamente.
- Pesquisa e filtro inicial por categoria.
- Agenda, Mapa e Favoritos com telas provisorias.
- Fotografias definitivas reservadas para E04.

- E03.3: lista como visualizacao padrao, com alternativa em grade.
- Pesquisa instantanea normalizada e por multiplos termos.
- Filtros combinaveis de categoria e subcategoria.
- Ordenacao original, alfabetica e por categoria.
- Parametros de pesquisa e visualizacao preservados na URL.
- Filtros dependentes de enriquecimento editorial adiados para E04.

- E03.4: paginas individuais por identificador na URL.
- Compartilhamento nativo ou copia de link.
- Retorno ao catalogo preservando filtros e visualizacao.
- Busca facetada com categorias e subcategorias dinamicas.
- Contagens calculadas sobre os resultados reais.
- Remocao de filtros incompativeis durante a pesquisa.
- Campos editoriais ausentes apresentados como pendentes.
- Rota como fonte unica do estado dos filtros.
- Calculo direto dos filtros, sem memoizacao manual.
- Lint sem avisos e sem erros.

- E03 concluida.
- MVP1: frontend inicial publicado e funcional.
- Identidade visual, navegacao responsiva e catalogo completo.
- Pesquisa instantanea, filtros facetados e ordenacao.
- Paginas individuais e links compartilhaveis.
- Validacoes visuais e funcionais aprovadas pelo desenvolvedor.
- Lint, build, integridade e publicacao verificados.
- Agenda, Mapa e Favoritos permanecem como telas provisorias.
- Enriquecimento editorial reservado para E04.

### E04 - Enriquecimento editorial

- Estrategia C aprovada: cobertura basica das 182 atividades e aprofundamento de 30 a 40 prioritarias.
- E04.1: modelo editorial e frontend preparados.
- E04.2: pesquisa e enriquecimento basico em lotes de 15 a 25 atividades.
- E04.3: fotografias autorizadas, creditos e atribuicoes.
- E04.4: aprofundamento seletivo.
- E04.5: validacao integrada.
- Catalogo JSON permanece como fonte canonica.
- Schema 1 preservado com metadados editoriais opcionais.
- Nivel editorial: basic ou detailed; ausencia significa pendente.
- Fontes devem registrar URL, data de consulta e campos sustentados.
- Datas editoriais no formato YYYY-MM-DD.
- Fotografias locais em frontend/public/images/activities/.
- Caminhos no JSON relativos a public, sem barra inicial.
- Fotografias em WebP, preferencialmente ate 960 px e 80 a 150 KB.
- Cada fotografia exige autoria, licenca e fonte verificadas.
- Creditos exibidos na pagina individual.
- Avaliacoes exigem valor, escala, fonte, URL e data de consulta.
- Precos devem indicar unidade ou base de cobranca.
- Distancias devem indicar origem e metodologia quando relevante.
- Campos desconhecidos permanecem ausentes ou nulos.
- Nao inventar dados nem copiar descricoes de terceiros.
- Preservar IDs, categorias e dados existentes.
- Um commit por lote validado.
- Sem novas dependencias ou infraestrutura editorial.

- E04.2A: enriquecimento textual de 14 praias e 3 trilhas.
- Cobertura editorial textual acumulada: 182/182.
- Fotografias pendentes para E04.3.
- Precos, avaliacoes, coordenadas e duracoes ainda nao confirmados.
- Trilhas: percursos e dificuldades requerem confirmacao local.
- Identidades e campos originais preservados.
- Validacao visual do primeiro lote aprovada pelo desenvolvedor.

- E04.2B: enriquecimento de 10 lagoas e 8 atividades de por do sol.
- Lagoa Coca-Cola localizada em Baia Formosa.
- Guarairas identificada como sistema estuarino.
- Restricoes ambientais de Jenipabu consideradas.
- Funcionamento do Mercado da Redinha requer confirmacao.
- Horarios, precos e disponibilidade para as datas da viagem ainda nao confirmados.
- Compatibilidade do ConvertFrom-Json com Windows PowerShell 5.1 preservada.

- E04.2C: enriquecimento de 16 atividades aquaticas.
- Quatro roteiros identificados como propostas autorais, nao pacotes comerciais.
- Referencias de operadores e fontes ambientais oficiais.
- Restricoes de mare, vento, navegacao e conservacao consideradas.
- Algumas modalidades possuem apenas uma fonte especifica; confirmacao complementar pendente.
- Disponibilidade, precos e requisitos individuais devem ser confirmados antes da contratacao.

- E04.2D: enriquecimento de 13 passeios terrestres e 12 nauticos.
- Restricoes sazonais de circulacao nas praias consideradas.
- Portarias Detran/Idema registradas nas referencias.
- Ofertas comerciais diferenciadas de propostas de roteiro.
- Quadriciclo ate Carcara e passeios especificos em Barra do Cunhau requerem confirmacao comercial.
- Programacao de forro independente do Auto do Potengi nao confirmada.
- Disponibilidade, precos e autorizacoes dos trajetos devem ser confirmados antes da contratacao.
- Formato compacto de entrada CSV delimitado adotado sem alterar o schema JSON.

- E04.2E: enriquecimento de 18 restaurantes e 4 atividades de danca.
- Localizacoes originais dos restaurantes preservadas.
- Programacao habitual diferenciada de eventos confirmados.
- Nenhuma data de evento criada por inferencia de recorrencia.
- Peixada do Cumpadre e Toca do Caranguejo possuem evidencia cadastral, mas funcionamento e cardapio nao confirmados.
- Descricao do Carcara limitada a informacoes comerciais verificaveis.
- Mercado da Redinha: evidencia jornalistica de novembro de 2026 incorporada ao registro gastronomico.
- Registro anterior de por do sol na Redinha preservado.
- Horarios especiais, reservas e programacao festiva pendentes.

- E04.2F: enriquecimento de 17 atividades historicas e culturais e 9 cientificas.
- Fontes institucionais priorizadas: Iphan, UFRN, Ibram, FJA, FAB, AEB, Idema e prefeituras.
- Campos sustentados identificados nas referencias do lote.
- Oito roteiros autorais diferenciados de pacotes comerciais.
- Museu Camara Cascudo preservado nas duas categorias com enfoques distintos.
- Parque das Ciencias identificado como integrante do complexo do MCC.
- Centro de Cultura Espacial diferenciado das areas operacionais militares.
- Exposicao Gestos Populares na Rampa anunciada ate 24/01/2027.
- Divergencia de precos do Ludovicus registrada sem fixar valor.
- Visitas ao Museu Cafe Filho e Museu Djalma Maranhao requerem confirmacao operacional.
- Planetario sem sessoes publicas confirmadas para o periodo da viagem.
- Horarios especiais e recessos universitarios pendentes de confirmacao.

- E04.2G: enriquecimento de 17 atividades de compras e 14 culturais.
- Datas, precos, nomes e links originais preservados.
- Programacao cultural consultada em 21/12/2026.
- Anuncios de produtores diferenciados de realizacao efetiva.
- Fobica do Jubila: contratacao publica identificada para 03/01.
- Polo Mirassol anunciado ate 10/01/2027.
- Gestos Populares anunciado ate 24/01/2027.
- Santos Reis: programacao especifica de 2027 nao corroborada.
- Reveillon publico anunciado, grade musical ainda pendente.
- Rastape: divergencia no horario de encerramento.
- Cave Summer e Lets Pipa: formacoes musicais originais requerem confirmacao.
- Redacao Praia: divergencia na grafia de Daniel Donato.
- Solana de 01/01: Ariel B identificado na pagina atualizada.
- Mercado de Ponta Negra e antigo Shopping do Artesanato requerem identificacao.
- Possivel sobreposicao entre centros de artesanato preservada para revisao.
- Feira do Cajueiro sem confirmacao operacional especifica.
- Referencias anteriores reutilizadas como contexto quando aplicavel.
- Horarios festivos e disponibilidade de ingressos pendentes.

- E04.2H: enriquecimento de 13 atividades esportivas e 14 rurais.
- Arena Tour e chute a gol diferenciados como servicos complementares.
- Pedra da Boca: agendamento previo e regras de visita documentados pela Sudema.
- Parque da Cidade: ciclismo e caminhada documentados por fontes municipais.
- Operadores rurais diferenciados de propriedades sem visitacao regular confirmada.
- Escalada indoor e Fazenda Sao Joao permanecem preliminares, sem fontes ou localizacao confirmadas.
- Nao foram criadas referencias ficticias para preencher lacunas.
- Disponibilidade nas datas da viagem permanece sujeita a confirmacao.

### Encerramento E04.2

- Oito lotes editoriais implementados.
- Cobertura textual basica: 182/182 atividades.
- Categorias com cobertura textual: 15/15.
- Registros com referencias: 180/182.
- Registros preliminares sem referencias: 2/182.
- Cobertura textual nao equivale a validacao operacional integral.
- Ressalvas, fontes unicas e possiveis duplicidades preservadas para revisao.
- Schema 1 e identidades originais preservados.
- Lint e build aprovados.
- E04.2 encerrada quanto a cobertura textual.
- Validacao editorial complementar permanece prevista em E04.4 e E04.5.

### E04.3A - Piloto fotografico concluido

Status: CONCLUIDO E APROVADO.

- Catalogo preservado: 182 atividades e 15 categorias.
- Cobertura fotografica: 14/14 praias; 14/182 atividades.
- 14 arquivos WebP locais; 1150082 bytes no total.
- Autoria, licencas e fontes revalidadas na aplicacao.
- Creditos e modificacoes apresentados no frontend.
- Pipeline Python reutilizavel em scripts/enrich-photos.py.
- Consultas progressivas, categorias Wikimedia Commons,
  backoff, cache e diagnostico de filtros.
- Classificador de relevancia geografica integrado.
- Selecao editorial visual obrigatoria antes da aplicacao.
- Cartoes integralmente clicaveis em lista e grade,
  preservando links externos e navegacao por teclado.
- Validacao fotografica, lint, build e conferencia
  funcional aprovados.

Limitacoes:

- Confianca geografica automatica nao equivale a
  confirmacao visual da localidade.
- Coordenadas dos atrativos nao estavam disponiveis
  para a comparacao GPS no piloto.
- Genipabu possui autoria presumida nos metadados.
- Pitangui foi selecionada editorialmente entre
  candidatos de confianca media.
- Controles interativos futuros devem permanecer
  acima da camada do link expandido dos cartoes.

### E04.3B - Suspensao temporaria

Status: IMPLEMENTACAO PARCIAL PRESERVADA.

- Selecao editorial de 65 atividades aprovada.
- Divisao em quatro lotes aprovada.
- B1: 21 atividades de natureza e paisagens.
- B2: 12 experiencias aquaticas.
- B3: 18 atividades historicas e cientificas.
- B4: 14 passeios terrestres e nauticos.

E04.3B.1:
- Selecao por IDs implementada para B1.
- 21 perfis de pesquisa e relevancia implementados.
- Classificacao geografica e tematica integrada.
- Distincao entre fotografia especifica e contextual.
- Perfis da Pedra da Boca aceitam Paraiba.
- Testes sinteticos aprovados.
- Validacao das 14 fotografias existentes aprovada.
- Descoberta interrompida por instabilidade do Commons,
  com ocorrencias de cirrussearch-too-busy-error.
- Nao houve aplicacao de novas fotografias.
- Nao houve manifesto B1 concluido.
- Diretorio local de revisao B1 vazio no diagnostico.
- Catalogo e frontend preservados.
- Adaptacao Python preservada para retomada posterior.

Limitacoes:
- Classificador B1 ainda nao validado sobre uma
  amostra real completa de fotografias.
- Perfis B2, B3 e B4 ainda nao implementados.
- Aplicacao de lotes mistos e reutilizacao direta
  de fotografias existentes ainda pendentes.
- Antes de retomar B1, tratar o diretorio de revisao
  vazio existente sem apagar o cache de consultas.
- Avaliar interrupcao antecipada de consultas quando
  a API apresentar indisponibilidade persistente.

### Selecao fotografica aprovada

B1 - Natureza e paisagens (21):

Lagoas:
Alcacuz; Arituba; Bonfim; Carcara; Coca-Cola;
Genipabu; Guarairas; Jacuma; Juventude; Pitangui.

Trilhas:
Grutas; Integracao; Pedra da Boca.

Por do sol:
Catamara pelo Rio Potengi; Dunas de Buzios;
Dunas de Genipabu; Imediacoes do Forte dos Reis Magos;
Lagoa de Guarairas; Mercado da Redinha;
Pedra do Rosario; Praia de Tourinhos.

B2 - Experiencias aquaticas (12):

Aula de kitesurf em Maracajau;
Aula de surfe em Ponta Negra;
Aula de wingfoil em Pirangi;
Caiaque na Redinha;
Caiaque ou pedalinho na Arituba;
Canoa havaiana em Ponta Negra;
Mergulho com cilindro em Maracajau;
Snorkel em Maracajau;
Snorkel em Perobas;
Snorkel em Pirangi;
Stand-up paddle em Pitangui;
Stand-up paddle em Ponta Negra.

B3 - Historia e ciencia (18):

Historico e cultural:
Beco da Lama;
Centro de Turismo de Natal;
Complexo Cultural Rampa;
Forte dos Reis Magos;
Igreja do Galo;
Instituto Historico e Geografico do RN;
Ludovicus - Instituto Camara Cascudo;
Museu Cafe Filho;
Museu Camara Cascudo da UFRN;
Museu de Cultura Popular Djalma Maranhao;
Pinacoteca Potiguar;
Teatro Alberto Maranhao.

Turismo cientifico:
Cajueiro de Pirangi;
Centro de Cultura Espacial da Barreira do Inferno;
Museu Camara Cascudo;
Museu de Ciencias Morfologicas da UFRN;
Parque das Ciencias da UFRN;
Planetario de Parnamirim.

B4 - Passeios terrestres e nauticos (14):

Buggy e quadriciclo:
Dunas fixas de Genipabu;
Dunas moveis de Genipabu;
Litoral norte + dunas moveis;
Litoral norte tradicional;
Lagoa do Carcara;
Pipa, Cacimbinhas e por do sol;
Pipa, Chapadao e Sibauma;
Pipa, Dunas de Malemba.

Barco ou catamara:
Auto do Potengi;
Barra do Cunhau com barco e transporte;
Entardecer na Lagoa de Guarairas;
Galinhos com barco e transporte;
Passeio ecologico em Barra do Cunhau;
Por do sol no Rio Potengi.

A selecao acima corresponde aos registros existentes
no catalogo, identificados por categoria e nome.
Resolver os IDs canonicos antes de implementar
os perfis dos lotes B2, B3 e B4.

### Repriorizacao do roadmap

Decisao aprovada em 2026-12-21:

- E01, E02 e E03: concluidas.
- E04.1, E04.2 e E04.3A: concluidas.
- E04.3B: suspensa temporariamente.
- E04.3C, E04.3D, E04.4 e E04.5: adiadas.
- E05: proxima frente ativa.
- E06 e E07: prioritarias antes da viagem.
- E08: opcional.

O enriquecimento fotografico nao bloqueia o backend,
a colaboracao ou a agenda.

Cobertura fotografica vigente: 14/182 atividades.
Cobertura textual vigente: 182/182 atividades.

A sincronizacao e a publicacao do commit fotografico
foram confirmadas e verificadas pelo usuario.

### E05.1 - Backend operacional

Data: 2026-12-21.

Status: CONCLUIDO E APROVADO.
Backend e frontend publicados e validados.
Catalogo, fotografias e conectividade aprovados pelo usuario.

- FastAPI 0.168.3 e Uvicorn 0.58.0.
- Python 3.12 e SQLite nativo, sem ORM.
- Tabelas: participants, sessions, votes, favorites,
  comments e agenda.
- Persistencia comprovada apos recriacao do container.
- Dados sinteticos de teste removidos.
- Nenhum dado pessoal inserido.
- API publica: https://adamo-api.tennesseelabs.com.br
- Health: /health, HTTP 200 e database=ok.
- CORS: https://tennesseecps.github.io
- CORS positivo, negativo e preflight validados.
- CORS nao substitui autenticacao.

Infraestrutura:
- Compose: backend/compose.yaml.
- Container: adamo-em-natal-api-1.
- Porta interna: 8000.
- Porta local: 127.0.0.1:8765.
- Volume: adamo-em-natal_adamo_data.
- Banco no container: /data/adamo.sqlite3.
- Reinicializacao: unless-stopped.
- Tunnel existente: tennesseelabs-local.
- Container tunnel: tennesseelabs-tunnel.
- Rede externa compartilhada: tennesseelabs-public.
- Alias da API: adamo-api.
- Rota Cloudflare: http://adamo-api:8000.
- DNS e HTTPS validados.
- Tunnel e Voxa preservados sem reinicializacao.
- Voxa web respondeu HTTP 200.
- MCP do Voxa nao foi retestado.

Operacao:
- Rede externa deve existir antes do compose up.
- Se o container tunnel for recriado, assegurar
  conexao com tennesseelabs-public, preservando
  video-transcript_default e o gateway original.
- Nao remover o volume SQLite.
- Credenciais e dados privados fora do Git.
- Backup do SQLite ainda pendente.

Frontend:
- Cliente reutilizavel em frontend/src/lib/api.ts.
- Timeout de cinco segundos.
- Health check independente do catalogo.
- Indicador de conectividade no rodape.
- Catalogo nao depende da resposta da API.
- Validacao funcional em navegador aprovada.

Modelo colaborativo aprovado:
- Semicolaborativo.
- Participantes votam, favoritam, comentam e
  propoem atividades para a agenda.
- Administrador confirma e gerencia a agenda.
- Identificacao simples e persistente no navegador.
- Mecanismo de sessao implementado na E05.2.

Tempos registrados:
- E05.1A: 3min57s; estimativa 15-20min.
- E05.1B: 2min03s; estimativa 20-30min.
- E05.1C: 4min16s; estimativa 15-30min.
- E05.1D: 4min04s; estimativa 15-20min.
- Tempo acumulado: 14min20s.
- Tempo decorrido: 19min10s.
- Estimativa total original: 65-100min.

### E05.2 - Identificacao e autenticacao

Data: 2026-12-21.

Status: CONCLUIDO E APROVADO.
Backend validado localmente e externamente.
Frontend publicado no commit f53dd61.
Oito verificacoes visuais aprovadas pelo usuario.

Modelo aprovado: opcao B.
- Catalogo permanece publico.
- Codigo compartilhado para participantes.
- Codigo exclusivo para administrador.
- Selecao do nome apos validacao do codigo.
- Um administrador e tres participantes ativos.
- Administrador tambem participa da colaboracao.
- Nomes e codigos mantidos fora do Git.
- Codigos configurados em backend/.env.
- Sessao individual de 90 dias.
- Token aleatorio, hash SHA-256 no SQLite.
- Authorization Bearer nas requisicoes.
- Revogacao de sessao no logout.
- Sem OAuth, JWT ou cadastro individual.

Backend:
- Modulo backend/app/auth.py.
- POST /auth/participants.
- POST /auth/login.
- GET /auth/me.
- POST /auth/logout.
- Dependencias current_user e require_admin.
- Rate limit global: 10 falhas em 60 segundos.
- Bloqueio temporario HTTP 429.
- Limitador em memoria, reiniciado com o container.
- 18 verificacoes de autenticacao aprovadas.
- Rate limit validado diretamente.
- Health publico aprovado apos rebuild.
- HTTP 403 inicial superado com ajuste dos
  cabecalhos do cliente de teste.
- Nenhuma alteracao nas regras do Cloudflare.

Frontend:
- Cliente lib/auth.ts.
- Contexto reutilizavel lib/authContext.ts.
- AuthProvider, IdentityDialog e IdentityControl.
- Sessao persistida em localStorage.
- Restauracao da identidade ao recarregar.
- Selecao, troca de participante e logout.
- Interface integrada ao cabecalho.
- Lint: zero erros e avisos.
- Build aprovado.

Limitacoes:
- Codigo compartilhado permite identificacao
  como outro participante do grupo.
- Rate limit global pode bloquear temporariamente
  usuarios legitimos.
- Sessao local pode permanecer durante falha de rede;
  autorizacao efetiva depende sempre do backend.
- Logout sem conectividade limpa a sessao local,
  mas pode nao revogar imediatamente o token remoto.
- Backup SQLite permanece pendente.

Tempos:
- E05.2A: 46s; estimativa 5-10min.
- E05.2B: 7min02s; estimativa 10-15min.
- E05.2C: 1min22s; estimativa 10-15min.
- E05.2D: concluida; estimativa 5-10min.
- Tempo decorrido total: aproximadamente 14min33s.
- Confirmacao final registrada antes do inicio da E06.1.
- Estimativa total: 30-50min.

### E06.1 - Votos, favoritos e comentarios

Data: 2026-12-21.

Status: CONCLUIDO E APROVADO.
Backend publicado e testado.
Frontend publicado no commit 70a2bce.
Oito verificacoes visuais aprovadas pelo usuario.

Backend:
- Modulo app/collaboration.py.
- Seis caminhos de API sob /collaboration.
- Todos os endpoints exigem sessao autenticada.
- Identidade determinada pelo token.
- Tabelas existentes reutilizadas, sem migracao.
- Lista de 182 IDs validos em activity_ids.json.
- Regenerar a lista quando o catalogo mudar.
- Votos individuais de 0 a 3.
- Ausencia de voto distinta de voto zero.
- Favoritos independentes dos votos.
- Comentarios compartilhados, ate 2000 caracteres.
- Edicao e exclusao restritas ao autor.
- Teste HTTP integrado: 13/13 aprovado.
- Participantes e dados temporarios removidos.
- Health local e publico aprovados.

Frontend:
- Cliente reutilizavel lib/collaboration.ts.
- CollaborationProvider e contexto compartilhado.
- Uma consulta para carregar votos e favoritos.
- Controles no catalogo e na pagina de detalhes.
- Gravacao automatica confirmada pelo servidor.
- Seletor compacto com quatro niveis de interesse.
- Remocao de voto pela opcao sem voto.
- Contador de progresso da votacao.
- Filtro de atividades ainda nao votadas.
- Pagina funcional de favoritos.
- Comentarios na pagina de detalhes.
- Identificacao do autor e data.
- Edicao e exclusao dos proprios comentarios.
- Reidentificacao quando a API retorna HTTP 401.
- Lint: zero erros e avisos.
- Build aprovado.

Simplificacoes:
- Comentarios atualizados ao abrir a experiencia
  ou mediante atualizacao manual.
- Sem WebSocket, notificacoes ou polling continuo.
- Ranking coletivo reservado para E06.2.
- Nenhuma infraestrutura adicional.
- Backup SQLite ainda pendente.

Tempos:
- E06.1A: 2min02s; estimativa 10-15min.
- E06.1B: 1min47s; estimativa 10-15min.
- E06.1C: 47s; estimativa 5-10min.
- E06.1D: concluida; estimativa 5-10min.
- Tempo total aproximado: 11min20s.
- Estimativa total: 30-50min.

### E06.2 - Ranking coletivo

Data: 2026-12-21.

Status: CONCLUIDO E APROVADO.
Backend publicado e testado.
Frontend publicado no commit 525d221.
Oito verificacoes visuais aprovadas pelo usuario.

Criterio aprovado:
- Soma dos pontos como classificacao principal.
- Quatro niveis de interesse, de 0 a 3.
- Pontuacao maxima atual: 12.
- Empates compartilham a mesma posicao.
- Atividades sem votos nao recebem posicao.
- Voto zero distinto de ausencia de voto.
- Participantes inativos excluidos.
- Favoritos nao interferem na classificacao.

Backend:
- GET /collaboration/ranking.
- Endpoint exige sessao autenticada.
- Agregacao das 182 atividades.
- Distribuicao dos votos por nivel.
- Contagem de participantes que votaram.
- Contagem de participantes pendentes.
- Contagem de favoritos.
- Testes de agregacao: 11/11 aprovados.
- Banco real consultado somente para leitura.
- Acesso anonimo bloqueado com HTTP 401.
- Health local e publico aprovados.
- Nenhuma migracao de banco necessaria.

Frontend:
- Cliente lib/ranking.ts.
- Pagina pages/Ranking.tsx.
- Sexto item na navegacao principal.
- Indicadores gerais de participacao.
- Pontuacao e distribuicao por atividade.
- Busca por nome e filtro por categoria.
- Opcao de incluir atividades sem votos.
- Posicao global preservada nos filtros.
- Links para detalhes das experiencias.
- Atualizacao ao abrir a pagina ou manualmente.
- Distribuicao agregada sem autoria individual.
- Lint: zero erros e avisos.
- Build aprovado.

Tempos:
- E06.2A: 27s; estimativa 5-10min.
- E06.2B: 1min33s; estimativa 10-15min.
- E06.2C: aproximadamente 3min14s; estimativa 5-10min.
- Estimativa total: 20-35min.

### Balanco consolidado E05-E06

Data: 2026-12-21.

Todas as entregas originalmente previstas para
21/12 foram concluidas e aprovadas em producao.

Commits funcionais:
- E05.1: 562a3bd.
- E05.2: f53dd61.
- E06.1: 70a2bce.
- E06.2: 525d221.

Estimativa original versus tempo real aproximado:
- E05.1: 65-100min / 19min10s.
- E05.2: 30-50min / 14min33s.
- E06.1: 30-50min / 11min20s.
- E06.2: 20-35min / 5min14s.

Total estimado: 125-200min.
Total acumulado: 50min17s.
Tempo corrido: 51min34s.
Inicio: 10:01:41.
Encerramento: 10:53:15.
Reducao frente ao minimo estimado: 59,8%.

Os tempos incluem validacoes e excluem os
intervalos entre entregas no total acumulado.
Horarios de aprovacao visual sao aproximados.

Validacoes:
- Autenticacao: 18/18.
- Colaboracao: 13/13.
- Ranking: 11/11.
- Verificacoes visuais: 27/27.
- Lint e build aprovados.
- Catalogo: 182 atividades, 15 categorias.
- Fotografias: 14.
- Participantes ativos: 4.
- Nenhum segredo versionado.

### Aprendizados de engenharia acumulados

As diretrizes abaixo complementam as regras
existentes e devem orientar as proximas etapas.

1. Proporcionalidade

- Projeto pessoal, um desenvolvedor.
- Evitar arquitetura e governanca corporativas
  desproporcionais ao problema.
- Preferir solucoes simples e reversiveis.
- Reutilizar infraestrutura existente.
- Nao criar novos servicos sem necessidade.

2. Fluxo de trabalho

- Definir, implementar, testar, corrigir,
  persistir, publicar e validar.
- Agrupar operacoes tecnicamente relacionadas.
- Evitar checkpoints artificiais.
- Nao pedir aprovacao para escolhas triviais.
- Marcar DECISAO ABERTA quando houver escolha
  relevante de produto, arquitetura ou escopo.
- Preservar autonomia tecnica dentro das
  decisoes ja aprovadas.

3. Scripts e correcoes

- Todo PowerShell deve ser autocontido em & { }.
- Manter compatibilidade com Windows PowerShell 5.1.
- Capturar sucesso e falha.
- Copiar toda a saida para o clipboard no finally.
- Verificar LASTEXITCODE de comandos externos.
- Nao interpretar stderr isoladamente como falha.
- Usar UTF-8 explicitamente.
- Em correcoes, entregar o script integral
  corrigido, nunca exigir edicao manual.
- Nao imprimir credenciais, tokens ou segredos.

4. Testes

- Priorizar o happy path e riscos relevantes.
- Validar persistencia e permissoes quando aplicavel.
- Evitar matrizes exaustivas sem beneficio claro.
- Usar dados temporarios ou bancos em memoria.
- Preservar dados reais dos participantes.
- Confirmar funcionamento em producao.
- Lint e build antes da publicacao do frontend.

5. Estimativas

- Usar os tempos observados como referencia.
- Evitar repetir estimativas superdimensionadas.
- Considerar implementacao, execucao, correcoes,
  publicacao e validacao.
- Registrar inicio, fim e duracao por subetapa.
- Distinguir tempo acumulado de tempo corrido.
- Nao tratar os tempos anteriores como garantia
  de desempenho para funcionalidades mais complexas.

6. Comunicacao

- Durante execucao, mensagens sucintas.
- Informar objetivo, comando e resultado esperado.
- Em decisoes relevantes, explicar alternativas.
- Evitar repeticao de contexto ja consolidado.
- Nao reler todo o JOURNAL a cada interacao.

7. Persistencia

- Git permanece a fonte canonica.
- STATE representa o estado ativo.
- JOURNAL preserva o historico acumulado.
- Atualizar ambos junto aos commits funcionais.
- Nao criar arquivos adicionais de governanca.
- Commit exclusivamente documental permitido
  excepcionalmente no encerramento de uma jornada
  para transferencia a uma nova conversa.

## 11. Proximo passo

E07.1 - Agenda semicolaborativa.

Antes de implementar:
- Discutir a dinamica funcional da agenda.
- Definir as subetapas e estimativas recalibradas.
- Preservar o modelo semicolaborativo aprovado.
- Considerar backup SQLite como prioridade,
  pois a votacao ja esta disponivel em producao.

Entregas restantes:
- E07.1: agenda semicolaborativa.
- E07.2: importar oito atividades ja decididas.
- E07.3: confirmacao administrativa.
- E07.4: reservas, custos e observacoes.
- Backup SQLite.
- E04.3B fotografica permanece suspensa.

Modelo de colaboracao:
- Todos podem votar, favoritar e comentar.
- Todos podem propor atividades para a agenda.
- Todos podem consultar a programacao.
- Administrador confirma e altera a agenda oficial.
- Administrador tambem participa normalmente.

Prazo:
- Chegada: 29/12/2026.
- Dias completos: 30/12/2026 a 07/01/2027.
- Encerramento da viagem: 08/01/2027.

Nao retomar enriquecimento fotografico.
Nao alterar funcionalidades aprovadas sem motivo.
Nao reiniciar o tunnel Cloudflare.
Nao criar novas estruturas de governanca.

Retomada:
- Repositorio tennesseecps/adamo-em-natal.
- Branch main.
- Local E:\git\adamo-em-natal.
- Ler STATE antes de qualquer implementacao.
- Consultar JOURNAL somente quando necessario.
- Iniciar pela discussao funcional da E07.1.


## Atualizacao E07.1 - 2026-12-21

- E07.0 concluida: backup SQLite consistente, integrity_check OK.
- Backup: E:\backups\adamo-em-natal\adamo-20261221-111023-304.sqlite3
- SHA256: 798B551FB29847B20AF7DA450C3CF0A3C8D75F10935EC88554DE03214464FBB1
- Restauracao do backup ainda nao testada.
- E07.1A concluida: API autenticada da agenda, migracao SQLite, validacao de datas, periodos, duplicidades e autoria.
- Backend publicado no container existente. Volume e tunnel preservados.
- E07.1B concluida: propostas pelo ranking, catalogo e detalhes, com indicadores de planejamento.
- E07.1C concluida: agenda coletiva de 11 dias, quatro periodos, planejamento e agenda oficial.
- Inclusao de atividades personalizadas, edicao e retirada pelo autor.
- E07.1D: validacao manual local aprovada, 8/8.
- Backend: 8/8 testes isolados aprovados.
- Frontend: lint e build aprovados.
- Modal de identificacao: controle mostrar/ocultar codigo.
- CORS: origens locais localhost:4173 e 127.0.0.1:4173 autorizadas explicitamente.
- Frontend sem polling ou novas dependencias.
- Publicacao do frontend encaminhada neste commit; confirmar deploy.
- Proxima etapa: E07.2, incorporar as oito atividades previamente decididas.
- E07.3: confirmacao administrativa e tratamento de alternativas.
- E07.4: reservas, custos e observacoes.
- Enriquecimento fotografico permanece suspenso.


## E07.2 - Confirmed activities without schedule

Status: completed and visually accepted.

- SQLite agenda day and period are nullable.
- Participant proposals still require both fields.
- Transactional migration preserves existing rows and IDs.
- Confirmed unscheduled activities appear in both agenda views.
- Eight confirmed activities imported from Airtable.
- Seven unscheduled; one scheduled.
- Imported records remain exclusively in the private SQLite database.
- No arbitrary association with public catalog entries.
- No new services or dependencies.
- Backend deployed; local and public health checks passed.
- Migration tests: 5/5.
- Visual acceptance: 5/5.
- Frontend lint and build passed.

Latest backup:
- File: adamo-20261221-113308-550.sqlite3
- Directory: E:\backups\adamo-em-natal
- Size: 49152 bytes
- SHA256: 9807A4D2A16FB4BF0EA1BFA4CC037C680B4A9C4338CD89579580251D0F1DD922
- SQLite integrity: OK.
- Full restoration not tested.

Next active stage: E07.3 - Agenda administration.

Pending:
- Administrator confirmation and scheduling.
- Rescheduling, rejection, cancellation and reopening.
- Alternative proposal handling.
- E07.4: reservations, costs and observations.
- Photos remain suspended.

## E07.3 - Administracao da agenda

Status: CONCLUIDA.
Encerramento tecnico: 2026-12-21 11:49:48
Tempo acumulado da etapa: 00:10:45

### Backend

- POST /agenda/admin: criacao diretamente confirmada.
- PATCH /agenda/admin/{id}: edicao e remanejamento.
- POST /agenda/admin/{id}/action: transicoes administrativas.
- Todos os endpoints protegidos por require_admin.
- Confirmacao de proposta descarta alternativas pendentes.
- Recusa, cancelamento, desconfirmacao, reabertura e restauracao.
- Restauracao de canceladas preserva agendamento incompleto.
- Propostas pendentes exigem data e periodo.

### Frontend

- Controles administrativos integrados na agenda.
- Formulario existente reutilizado para edicao administrativa.
- Criacao diretamente confirmada com agendamento opcional.
- Secao recolhivel de recusadas e canceladas.
- Controles administrativos ocultos para participantes.

### Validacao

- Testes funcionais isolados: 8/8.
- Aceitacao funcional e visual: 9/9.
- Lint e build aprovados.
- API local e publica operacionais.
- Endpoints administrativos sem autenticacao: HTTP 401.
- Oito atividades confirmadas preservadas.
- Registros ficticios removidos.
- Integridade SQLite e foreign keys aprovadas.
- Cloudflare Tunnel e volume persistente preservados.

### Estado funcional

Agenda colaborativa e administracao implementadas.
Frontend preparado para publicacao via GitHub Pages.
Confirmar propagacao do deploy antes de encerrar a publicacao.

Proxima etapa: definir com o usuario as prioridades restantes.

## E07.4 - Custos e reservas

- Estado: implementacao concluida; publicacao frontend pendente de confirmacao.
- Atualizacao: 2026-12-21 13:52:06.
- Administrador pode editar custos, reservas, endereco, contato e observacoes.
- Participantes podem consultar os detalhes.
- Custos individuais, coletivos, gratuitos ou desconhecidos.
- Valores armazenados em centavos.
- Quantidade variavel de participantes por atividade, inicialmente quatro.
- Total individual multiplicado pela quantidade de participantes.
- Total coletivo registrado diretamente.
- Custo desconhecido nao equivale a zero.
- Reservas: dispensada, pendente, realizada ou a verificar.
- Terceira aba da agenda: Custos e reservas.
- Consolidacao exclusiva das atividades confirmadas, inclusive sem agendamento.
- Resumo financeiro, custos por categoria e atividade, reservas pendentes e a verificar.
- Atividades personalizadas agrupadas em categoria propria.
- Sem media individual global, pagamentos ou divisao nominal de despesas.
- Sem novas dependencias, tabelas ou servicos.
- Backend publicado e migracao real validada.
- Testes funcionais isolados: 8/8 aprovados.
- Testes de aceitacao: 8/8 aprovados pelo usuario.
- Lint e build aprovados.
- Registro ficticio TESTE-E074 ausente apos limpeza.
- Oito atividades confirmadas preservadas.
- Integridade SQLite e chaves estrangeiras verificadas.
- Cloudflare Tunnel preservado.
- Publicacao dos controles administrativos E07.3 confirmada anteriormente pelo usuario.
- Proximo passo imediato: E07.4D.4, confirmar frontend publico.
- Depois: encerrar E07 e definir prioridades de E08.

## E09 - Enriquecimento do catalogo

- E07 definitivamente encerrada; publicacao confirmada pelo usuario.
- E08 permanece planejada, sem nova implementacao.
- E09.1 aprovada: profundidade intermediaria.
- E09.2A: inventario concluido, 18 atividades gastronomicas.
- E09.2B/C: lote 1 pesquisado e aprovado.
- E09.2D: lote 2 pesquisado; persistencia incremental autorizada.
- Pesquisa acumulada: 12/18 atividades.
- Arquivo local: E:\backups\adamo-em-natal\enrichment-research.json
- SHA256: 8C0DDC4DF30868FEC62EFB4B9C66331D1781DC51DF857DD7D81101929B143648
- Tamanho: 73897 bytes.
- Identificadores vinculados ao catalogo: 12/12.
- Precos classificados como oficiais, historicos, estimados ou desconhecidos.
- Avaliacoes de plataformas mantidas separadamente.
- Pesquisa qualitativa, sem amostragem estatistica.
- Dados coletados nao autorizados para publicacao automatica.
- JSON de pesquisa fora do Git e do GitHub Pages.
- Fontes e ressalvas preservadas; referencias diretas incompletas devem ser recuperadas.
- Proximo passo: E09.2E, pesquisar as seis atividades restantes.
- Depois: consolidacao E09.2F e definicao dos dados publicaveis antes da E09.3.
- Atualizado: 2026-12-21 14:16:19.

## E09.2E-F - Pesquisa gastronomica consolidada

- Pesquisa intermediaria concluida: 18/18 atividades.
- Lotes 1 e 2: 12 fichas anteriores preservadas.
- Lote 3: seis fichas acrescentadas.
- Arquivo local: E:\backups\adamo-em-natal\enrichment-research.json
- SHA256 atual: 8D77A3DEAD5EA19587B719E2F19E2211D4D26A9DB520BD13CD3AACBC617B94DB
- SHA256 anterior: 8C0DDC4DF30868FEC62EFB4B9C66331D1781DC51DF857DD7D81101929B143648
- Backup anterior: E:\backups\adamo-em-natal\enrichment-research.json.before-lot3-20261221-142804-242.bak
- Tamanho atual: 109218 bytes.
- Cobertura e identificadores: 18/18.
- Pendencias de identidade: Frutos do Mar e Toca do Caranguejo.
- Divergencias de horarios e enderecos registradas.
- Mercado da Redinha tratado como mercado multicomerciante.
- Restaurante Serido: pesquisa oficial de precos localizada, unidade ainda nao confirmada.
- Valores desconhecidos preservados como null.
- Dados de pesquisa continuam fora do Git e do GitHub Pages.
- Nenhuma alteracao no catalogo, frontend, backend ou SQLite.
- Proximo passo: E09.3, definir modelo publicavel e implementacao visual.
- Atualizado: 2026-12-21 14:28:04.

## E09.3A - Modelo e filtro de publicacao

Status: concluido em 2026-12-21.
Decisoes aprovadas: cards compactos, simulador integrado
a agenda e manutencao das fotografias existentes.

- Gerador: scripts/generate_enrichment.py.
- Modelo candidato: schemaVersion 2.
- Cobertura: 18/18 estabelecimentos.
- Aprovacao editorial explicita por estabelecimento.
- Allowlist de campos e estruturas aninhadas.
- Testes essenciais: 8/8.
- Pesquisa original preservada.
- Nenhuma publicacao em producao.

Arquivos locais fora do repositorio:
- E:\backups\adamo-em-natal\enrichment-research.json
- E:\backups\adamo-em-natal\enrichment-editorial-approval.json
- E:\backups\adamo-em-natal\enrichment-public-candidate-v2.json

SHA256 pesquisa: 8D77A3DEAD5EA19587B719E2F19E2211D4D26A9DB520BD13CD3AACBC617B94DB
SHA256 aprovacao: 9C0338571D6B36999D081854A2FDB55417AB8D3E2A5604C7C4A122DF0A5F24E8
SHA256 candidato: 37E8031B6DD0135288B4D9F9EF9A85B78838F4A6EB2D0A9A85D7259936A44903

Cobertura: descricao 18, especialidades 17, endereco 16,
telefone 12, WhatsApp 3, horarios 9, links 8,
estimativa financeira 1 e avisos 18.

Restricoes: notas, contagens, sinteses de avaliacoes,
precos historicos e precos individuais de cardapios
permanecem excluidos. Divergencias comerciais preservadas
por avisos ou omissao de campos. Estimativa do Manary
preliminar. Horarios especiais nao confirmados.

A validacao estrutural nao substitui revisao factual
nem garante direitos de reproducao de textos.

Proxima etapa: E09.3B - cards compactos enriquecidos.

### E09.3B - Compact enriched cards - CLOSED

- Status: implemented and accepted on 2026-12-21.
- User visual acceptance: 8/8.
- Added typed enrichment model and runtime validation.
- Development-only endpoint serves the approved local candidate.
- Candidate remains outside the repository and production build.
- Explore cards support editorial description, address, specialties,
  duration, estimated individual budget and one practical notice.
- Search includes enriched editorial fields.
- Existing media, voting, favorites and agenda controls preserved.
- Ranking and Favorites layouts unchanged.
- Lint and production build passed.
- No backend, database or production data changes.
- Vite development startup initially blocked by an existing instance.
  Controlled restart was proposed before visual acceptance.
- Local candidate SHA256:
  37E8031B6DD0135288B4D9F9EF9A85B78838F4A6EB2D0A9A85D7259936A44903

Next step: E09.3C - enriched activity detail page.
Publication remains deferred until E09.3E.

### E09.3C - Enriched activity details - CLOSED

- Status: implemented and accepted on 2026-12-21.
- User visual acceptance: 10/10.
- Enriched description, specialties, address, duration, estimated
  individual budget, opening hours, contacts, reservations,
  useful links and editorial notices integrated.
- Address opens Google Maps in a new tab.
- Brazilian mobile numbers open WhatsApp when recognized.
- Explicit WhatsApp contacts open WhatsApp directly.
- Landline numbers retain telephone links.
- Invalid or ambiguous contact formats remain plain text.
- WhatsApp account registration is not independently verified.
- Shared formatting functions extracted into enrichmentFormat.ts.
- Existing media, comments, voting, favorites, agenda,
  sharing, references and original catalog fallback preserved.
- Lint: zero warnings and zero errors.
- Production build passed without candidate data.
- No backend or database changes.
- Candidate remains exclusively local and unchanged.

Next step: E09.3D - cost simulator.
Publication remains deferred until E09.3E.

## E09.5 - Gastronomy deployment candidate

- Updated: 2026-12-21 17:32:54.
- E07: live publication and user acceptance completed.
- E09.4: deep research completed, 18/18 activities,
  9/9 batches. Original research remains outside Git.
- Deep research SHA256: A761F67E77B4D8BF25E1C494C248A102FFA5913FA5913144EC976956B4FD9D22.
- E09.5.1: extended enrichment schema V3 and
  ActivityGastronomy component implemented.
- E09.5.2: 18/18 public candidate records processed.
- Original V3 candidate SHA256: 0C3CB7A506F466B1B5154B24E8AAA555DF28FAE84FAD6E6D9DD8EC920877903C.
- E09.5.3: production loader enabled; local Vite
  enrichment middleware removed.
- Public dataset: frontend/public/data/enrichment.json.
- Public dataset SHA256: 27F708147DF83EF77F46087C8E6859492EB227C3CB1ACF76F36C6EC12882CE2A.
- Public dataset: 18 activities and 32 price references.
- Historical prices and online ordering prices are
  informational, not current quotations.
- Source references are included; full independent
  verification of all editorial claims is not established.
- Public ratings, review counts, third-party review
  excerpts and new third-party photographs excluded.
- Backend, database, authentication and tunnel unchanged.
- Interactive meal simulator remains deferred.
- Publication confirmed by live user testing; acceptance 9/9.
- E09.5.4: completed and accepted.

## E09.6 - Gastronomy release closure

- Closed: 2026-12-21 17:41:12.
- Status: COMPLETE for the approved gastronomy scope.
- Functional commit: 625d08f.
- Production: 18 enriched gastronomy activities.
- Price references: 32.
- Public dataset SHA256:
  27F708147DF83EF77F46087C8E6859492EB227C3CB1ACF76F36C6EC12882CE2A.
- Live user acceptance: 9/9.
- Existing collaboration features accepted.
- Lint: zero errors and warnings.
- Production build: 51 modules.
- Backend, database and tunnel unchanged.
- Private research and original candidates preserved.
- Full independent editorial source audit not established.

### Pending scope

- Interactive meal simulator: deferred.
- Enrichment of the remaining 164 activities.
- Maps, geolocation and agenda navigation.
- Operational readiness and backup strategy.
- Additional photographs and review licensing.

### Next decision

No new implementation authorized.
Select the next priority with the user.
Read STATE first when resuming.

## E10.1B - Trail enrichment completed

Updated: 2026-12-21 18:42:29

Status: CLOSED within approved scope.

Release commit: a2c3dfb.

Production:
- 193 activities, 15 categories.
- 14 trail activities: 3 enriched existing and 11 new.
- 12 internal routes at Pipa sanctuary.
- Dedicated trail detail component.
- Existing activity IDs preserved.
- Gastronomy dataset preserved.
- Frontend and backend synchronized.
- Public catalog and gastronomy JSON content identical
  to local release datasets.
- Public frontend and current JavaScript bundle verified.
- Backend local health check passed.
- Functional acceptance: 4/4, confirmed by user.
- Favorite persistence verified and original state restored.
- SQLite volume and Cloudflare Tunnel preserved.
- No photo enrichment performed.

Catalog SHA256 (local working copy):
17289A64CCC7A66C29D0983050713741C9E880F8066A166FE04B1BD62DE124D4

Limitations:
- Full independent factual source audit not completed.
- Unconfirmed route metrics remain omitted or qualified.
- Holiday schedules and availability not confirmed.
- SQLite backup integrity verified; restoration not tested.
- Deferred trail candidates remain in private research files.
- Photo enrichment remains suspended.

Current active stage: E10.1C.

Next objective:
Enrich the eight existing sunset activities, focusing on
viewing experience, access, arrival times, infrastructure,
prices, reservations, contacts and practical restrictions.
No photo enrichment.

## D01 - Custom domain completed

Updated: 2026-12-21 18:58:27

Status: CLOSED.

Canonical frontend:
https://natal.tennesseelabs.com.br

Backend:
https://adamo-api.tennesseelabs.com.br

Release commit: 0149d02.

- Cloudflare CNAME: natal -> tennesseecps.github.io.
- DNS only; TTL Auto.
- GitHub Pages custom domain active.
- HTTPS enforced and certificate validated.
- Legacy GitHub Pages URL redirects to new domain.
- Vite base: /.
- Backend accepts old and new frontend origins.
- Backend public CORS previously verified for both origins.
- Cloudflare security rules unchanged.
- SQLite volume and Cloudflare Tunnel preserved.
- Public catalog and enrichment datasets verified.
- Catalog: 193 activities, 15 categories, 14 trails.
- Functional acceptance: 6/6, confirmed by user.
- Existing collaborative data accessible.
- Frontend and backend operational.

Backup:
E:\backups\adamo-em-natal\adamo-20261221-185046-870.sqlite3

SHA256:
72288CF06BD4A932FD048EDAC5E81A3DFB6E73F7BDD7E0C6BFBB9250D2FCD5D5

Backup integrity verified; restoration not tested.

Operational note:
Cloudflare rejects the default Python HTTP client
signature with error 1010. Browser access is operational.
No security exceptions were introduced.

Current active stage: E10.1C.

Resume sunset enrichment for the eight existing activities.
No photo enrichment.

## E11 - Redesign da pagina inicial

Atualizado: 2026-12-21 20:04:50

Status: implementacao concluida e aceita localmente.
Publicacao encaminhada; verificacao em producao pendente.

- Abertura editorial com mosaico de quatro imagens.
- Morro do Careca com caes, coco, natureza e camaroes.
- Frase: Que a felicidade nos encontre distraidos.
- Periodo: 29/12/2026 a 08/01/2027.
- Contadores e botao promocional removidos.
- Busca, categorias e navegacao preservadas.
- Imagens WebP locais e arquivo de creditos.
- Direitos de uso confirmados pelo responsavel.
- Verificacao documental independente nao realizada.
- Aceitacao visual confirmada pelo usuario.
- Build oficial e integridade dos recursos aprovados.
- Catalogo, backend, SQLite e tunnel preservados.
- Nenhuma nova dependencia.

Proximo passo imediato:
Confirmar deploy e abertura em producao.

Depois:
Retomar E10.1C.1, enriquecimento das oito atividades
de por do sol, sem fotografias.

## E12 - Resiliencia da API no frontend (24/12/2026)

- Incidente observado as 09:38 BRT: agenda e ranking
  indisponiveis no dispositivo de um participante.
- Backend e Cloudflare Tunnel sem reinicializacoes.
- Nenhuma requisicao correspondente registrada no backend
  no horario observado. Causa original indeterminada.
- Corrigidas fragilidades comprovadas em frontend/src/lib/api.ts:
  timeout de 15 segundos por tentativa, ate duas retentativas
  para GET em falhas transitorias e cancelamento compativel
  sem AbortSignal.timeout/any.
- Operacoes de escrita permanecem com tentativa unica.
- Diagnosticos no console sem tokens, query strings ou IDs
  numericos dos endpoints.
- Validacao: 14 testes funcionais, dois testes complementares,
  lint e build aprovados.
- Compatibilidade em iPhone fisico ainda nao verificada.
- Backend, SQLite e infraestrutura preservados.
- Publicacao do frontend via GitHub Actions; deploy a verificar.
- Proxima atividade: confirmar publicacao e retomar E10.1C.1.

## CP002 - Resiliencia e compatibilidade movel (24/12/2026)

### E12 - Encerrada

- Correcao funcional publicada no commit
  90cacb17e72f82941b09c8eb4b5f1d6a082dcf56.
- GitHub Actions: Deploy frontend, run 51590628354,
  concluido com sucesso em 58 segundos.
- Frontend HTTP 200, bundle index-eqH9Tktv.js confirmado.
- API health e banco de dados OK.
- Validacao funcional: 14 testes iniciais e dois testes
  complementares aprovados; lint e build aprovados.

### E13 - Investigacao encerrada nesta rodada

- Falha de identificacao reproduzida no BrowserStack.
- Logs do backend sem requisicao de autenticacao
  correspondente na janela investigada.
- Backend e tunnel sem reinicializacoes.
- CORS em producao validado: health e preflights de
  autenticacao e agenda retornaram HTTP 200.
- BrowserStack: Safari iOS 15 e iOS 26 funcionaram;
  Safari iOS 17 e iPhone 16 apresentaram falhas.
  Chrome no iPhone 16 funcionou.
- TestingBot: Safari iOS 18 confirmado com POST
  /auth/participants HTTP 200 e CORS correto.
- Teste complementar no TestingBot reportado como
  bem-sucedido pelo usuario, sem captura adicional
  da versao exata do iOS.
- Nao demonstrada incompatibilidade generalizada
  com Safari. Causa das falhas especificas indeterminada.
- Nenhuma nova correcao funcional indicada nesta rodada.
- Rodrigo e Lais utilizam iPhone; retorno dos testes
  nos dispositivos pessoais ainda pendente.
- Safari/iPhone passa a ser navegador prioritario
  nas validacoes futuras.

### Proxima atividade

- Retomar E10.1C.1: enriquecimento das oito atividades
  relacionadas ao por do sol, sem inclusao de fotos.
- Reabrir investigacao movel apenas diante de nova
  evidencia concreta de falha.

## Operacao de producao - 27/12/2026

Estado operacional vigente, posterior ao CP002.

### Infraestrutura

- Backend migrado definitivamente em 26/12/2026
  para um servidor local dedicado a producao.
- Estacao de desenvolvimento preservada como
  contingencia, sem inicializacao automatica
  dos containers antigos de producao.
- Manter somente uma instancia ativa do backend
  de producao e uma copia autoritativa do SQLite.
- Manter somente um conector ativo do Named Tunnel
  de producao nesta arquitetura.
- Frontend, backend e URLs publicas preservados.
- Nenhuma alteracao funcional na aplicacao.
- Docker Compose operacional no servidor de producao,
  com configuracoes privadas fora do repositorio.
- Volume persistente SQLite preservado no destino.
- Politica de reinicializacao: unless-stopped.
- Nao executar o Compose antigo na estacao de
  desenvolvimento sem procedimento de contingencia.

### Dados e recuperacao

- Escritas interrompidas na origem durante a
  transferencia definitiva do banco.
- Backup consistente do SQLite criado e verificado.
- Transferencia validada por tamanho e SHA256.
- Restauracao no destino e integridade SQLite
  verificadas com sucesso.
- Backend local e publico homologados.
- Funcionamento publico confirmado pelo usuario.
- A copia antiga na estacao de desenvolvimento
  e historica e nao constitui a base autoritativa.
- Restauracao durante a migracao: validada.
- Restauracao de backups recorrentes e recuperacao
  de desastre: ainda nao homologadas.
- As limitacoes historicas registradas nas etapas
  anteriores correspondem ao estado daquelas datas.

### Administracao operacional

Modulo PowerShell local no servidor de producao:

- prod-status: estado dos containers.
- prod-health: verificacoes locais e publicas.
- prod-resources: consumo de recursos.
- prod-start: inicializacao controlada.
- prod-stop: parada controlada.
- prod-logs: consulta de logs operacionais.

Status, health e resources validados.
Start e stop verificados em modo WhatIf;
execucao real por esses comandos ainda nao homologada.

### Disponibilidade

- Configuracoes de energia ajustadas para evitar
  suspensao e hibernacao automaticas.
- Inicializacao automatica do ambiente configurada.
- Recuperacao apos reinicializacao completa ainda
  nao homologada.
- Recuperacao automatica apos falta de energia
  ainda pendente de configuracao e validacao.
- Politica recorrente de backup e simulacao de
  contingencia ainda pendentes.
- Nao realizar reinicializacao de producao sem
  backup atualizado e janela de manutencao.

### Retomada

- E14 encerrada no CP004.
- E10.1C.1 temporariamente suspensa por decisao
  do desenvolvedor. Retomada mediante autorizacao.
- Investigacao Safari/iPhone permanece condicionada
  a nova evidencia concreta de falha.
- Pendencias operacionais devem ser acompanhadas
  separadamente, sem bloquear o trabalho editorial.

## CP004 - Redesign UX/UI da agenda (27/12/2026)

Projeto: PRJ-007 - Adamo em Natal.
Branch operacional: main.

### E14 - Encerrada

- E14.1: navegacao temporal por dia, seletor horizontal
  persistente, setas e selecao contextual.
- Dia selecionado e modo preservados em sessionStorage.
- Data inicial considera o fuso America/Fortaleza.
- E14.2: visoes Dia e Viagem, com resumo dos 11 dias,
  contadores e acesso direto a programacao diaria.
- E14.3: cabecalho compacto, atividades a agendar
  recolhidas e detalhes secundarios expansiveis.
- Controles administrativos recolhidos com HTML nativo.
- Edicao e retirada de propostas pelos participantes
  permanecem acessiveis.
- E14.4.1: retorno contextual da atividade a agenda,
  preservando o dia selecionado.
- Origem da navegacao representada por origem=agenda.
- Retorno convencional ao catalogo preservado.
- Nenhuma nova dependencia.

### Validacao

- Lint: zero erros e zero avisos.
- TypeScript e build Vite aprovados.
- Build final: 194 ms, 53 modulos.
- Bundle JS: index-CbEqoG3J.js.
- Bundle CSS: index-DwIm7L8D.css.
- Validacao integrada local: oito criterios aprovados
  inicialmente; retorno contextual corrigido depois.
- Reteste final aceito pelo desenvolvedor.
- Operacoes colaborativas de gravacao nao retestadas,
  por restricao explicita de nao alterar dados de producao.
- Deploy e verificacao remota registrados no relatorio
  de publicacao do CP004.

### Escopo preservado

- Backend, SQLite, Docker Compose e Cloudflare Tunnel.
- Catalogo e enriquecimento editorial.
- Funcionalidades colaborativas e regras de negocio.
- Pendencias de Safari/iPhone e recuperacao operacional.

### Proximo passo

- Confirmar publicacao e disponibilidade do frontend.
- Sincronizar CP004 na Central de Projetos do Airtable,
  mediante consulta ao protocolo ativo.
- E10.1C.1 permanece suspensa ate nova autorizacao.
- Acompanhar pendencias operacionais separadamente.

## E15 - Disponibilidade por periodo

Atualizado: 2026-12-28 12:19:51 -03:00.

- E15.1: implementacao local concluida em 28/12/2026.
- Visao Viagem organizada por manha, tarde e noite.
- Atividades de dia inteiro preservadas.
- Periodos sem atividades ativas apresentam atalho
  Agendar atividade.
- Propostas pendentes consideradas na disponibilidade,
  inclusive quando ocultas pelo modo Oficial.
- Reutilizacao do seletor e formulario existentes,
  com data e periodo predefinidos.
- Retorno a visao Viagem previsto apos salvamento
  iniciado pelo novo atalho.
- Navegacao para a programacao diaria preservada.
- Lint: zero erros e avisos.
- TypeScript e build Vite aprovados.
- E15.2: homologacao local dispensada pelo desenvolvedor
  devido a impedimento de autenticacao local.
- E15.3: publicacao autorizada neste commit.
- Bundle JS esperado: assets/index-B-0xQ_kR.js.
- Bundle CSS esperado: assets/index-CltUH2G2.css.
- Resultado do deploy a confirmar pelo relatorio.
- E15.4: homologacao funcional em producao pendente.
- E15.5: sincronizacao CP005 posterior a verificacao
  e aceitacao funcional, mediante protocolo ativo.

Escopo preservado:
- Backend, SQLite, autenticacao e infraestrutura.
- Catalogo, enriquecimento e dependencias.
- E10.1C.1 permanece suspensa.
- Pendencias operacionais e Safari/iPhone preservadas.

## E16 - UX mobile da viagem

Atualizado: 2026-12-28 14:48:14 -03:00.

### Consolidacao E15

- Commit funcional: 82bd572459b7d922db90275629ac83e65c20e754.
- Deploy 52324588764 aprovado.
- Frontend HTTP 200 e SHA256 dos bundles confirmados.
- E15.4: homologacao funcional em producao aprovada 7/7.
- Agrupamento, disponibilidade, agendamento, predefinicao
  de data e periodo, retorno contextual e layout mobile
  aprovados pelo desenvolvedor.
- Persistencia documental incorporada nesta etapa.
- Sincronizacao do indice global permanece pendente.

### Implementacao E16

- E16.1: navegacao rapida entre datas.
- E16.2: dias recolhiveis e indicadores de ocupacao.
- E16.3: acesso aos detalhes e recuperacao da rolagem.
- E16.4: agendamento adicional em periodos ocupados.
- E16.5: filtro de disponibilidade.
- Alteracao funcional exclusiva em Agenda.tsx.
- Blob validado: a1ba4687f9c246382fa751bdf44f2c1f35e0a931.
- Lint sem erros ou avisos.
- TypeScript e build Vite aprovados.
- Homologacao local dispensada por autorizacao expressa,
  considerando o impedimento de autenticacao da E15.
- E16.6: publicacao autorizada neste commit.
- Bundle JS esperado: assets/index-5b0Zt1lg.js.
- Bundle CSS esperado: assets/index-pDZj6yju.css.
- Deploy e integridade publica a confirmar pelo relatorio.

### Proximos passos

- E16.7: homologacao funcional em producao.
- Consolidar checkpoint apos aceitacao funcional.
- Sincronizar Airtable somente mediante comando autorizado
  e consulta ao protocolo ativo.
- E10.1C.1 permanece suspensa.
- Preservar pendencias operacionais e Safari/iPhone.
- Backend, banco, autenticacao e infraestrutura inalterados.

## CP005 - Consolidacao E15 e E16

Projeto: PRJ-007 - Adamo em Natal.
Atualizado: 2026-12-28 15:28:05 -03:00.
Branch operacional: main.

Esta secao consolida o estado vigente e supera as
pendencias historicas de publicacao e homologacao
registradas nas secoes E15 e E16.

### E15 - Encerrada funcionalmente

- Disponibilidade e agendamento por periodo.
- Commit funcional:
  82bd572459b7d922db90275629ac83e65c20e754.
- Deploy 52324588764: success.
- Frontend HTTP 200 e integridade SHA256 confirmada.
- Homologacao funcional em producao: 7/7.
- Homologacao local dispensada por impedimento
  de autenticacao e autorizacao do desenvolvedor.

### E16 - Encerrada funcionalmente

- E16.1: navegacao rapida entre datas.
- E16.2: dias recolhiveis e indicadores de ocupacao.
- E16.3: detalhes e recuperacao da rolagem.
- E16.4: agendamento em periodos ocupados.
- E16.5: filtro de disponibilidade.
- E16.6: publicacao concluida e verificada.
- E16.7: homologacao funcional em producao, 11/11.
- Nenhuma ressalva funcional informada.
- Commit funcional:
  0349215d52b466a8abe4ea9bafb0edbb2eed6652.
- Deploy 52351189319: success.
- Frontend HTTP 200.
- Lint e build aprovados.
- Integridade SHA256 dos bundles publicos confirmada.
- JS: assets/index-5b0Zt1lg.js.
- SHA256 JS:
  23559737043A7E60EFEC170964CF7F3FB4D64B102A7DFC86F2C749825351C910
- CSS: assets/index-pDZj6yju.css.
- SHA256 CSS:
  60F132B1E9AEC428DED04336CE3A446FB2D7E2D24DA551AC61882CA3FFE159D9

### Pendencias preservadas

- E10.1C.1 permanece suspensa ate autorizacao.
- Retorno dos usuarios reais em dispositivos pessoais.
- Causa das falhas especificas Safari/BrowserStack
  permanece indeterminada.
- Reabrir investigacao movel somente mediante
  evidencia concreta de falha.
- Homologacao da recuperacao apos reboot.
- Recuperacao automatica apos falta de energia.
- Backup recorrente e recuperacao de desastre.
- Simulacao de contingencia.
- Homologacao real dos comandos prod-start/prod-stop.
- Restauracao durante a migracao permanece validada.
- Manter um backend ativo, uma base autoritativa
  e um conector de producao ativo.
- Nao reinicializar producao sem backup atualizado
  e janela de manutencao.

### Persistencia e continuidade

- E16.8: consolidacao documental do CP005.
- Nenhuma nova alteracao funcional.
- Backend, banco, catalogo e infraestrutura preservados.
- Sincronizacao Airtable pendente de autorizacao
  e consulta ao protocolo ativo.
- Confirmacao do commit documental pelo relatorio
  de publicacao.
- Proxima frente funcional a definir pelo desenvolvedor.

## E17 - Acesso privado de visitante (2026-12-30)

- E17.1A-E: autenticacao, sessao de visitante revogavel,
  agenda confirmada somente leitura e configuracao opcional
  de VIEWER_ACCESS_CODE, sem nova migracao SQLite.
- Homologacao integrada isolada E17.1E: PASS,
  inclusive 17 operacoes bloqueadas, regressao de perfis
  anteriores e persistencia no navegador.
- E17.1F-R1: acesso por link com chave no fragmento,
  limpeza da URL e protecao dos perfis existentes.
  Testes isolados, lint e build: PASS.
- Homologacao visual adicional isolada dispensada pelo
  desenvolvedor; validar o novo link em producao.
- Publicacao sequencial: backend antes do frontend.
  Deploy e homologacao em producao ainda pendentes.
- CP006 somente apos homologacao. Pendencias anteriores
  permanecem preservadas.
- Nao registrar chaves, tokens ou links privados no repo.

## CP006 - Encerramento E17

Data de consolidacao: 2026-12-30 18:12:10 -03:00.

Este checkpoint atualiza o estado vigente do CP005
e encerra as pendencias de publicacao e homologacao E17.

### Acesso privado de visitante

- E17.1 concluida e validada.
- Autenticacao exclusiva, sem cadastro de participante.
- Sessao persistente com validade de 90 dias.
- Token revogavel coletivamente por rotacao do codigo.
- Agenda restrita a atividades confirmadas.
- API com selecao explicita dos campos permitidos.
- Visitante sem permissoes de escrita ou administracao.
- Navegacao temporal da agenda preservada.
- Link privado com autenticacao automatica.
- Chave removida da URL apos captura.
- Sessao existente de participante preservada.
- Nenhuma migracao de schema SQLite.
- Credenciais mantidas fora do repositorio publico.

### E17.2 - Publicacao concluida

Backend:
- Commit: 8978ddb97ed4336c1147d5dfb17a09d00497e946.
- Publicado no servidor Asus.
- Backup consistente do SQLite com integridade validada.
- SHA256 do backup:
  15f0b01830103b47db14fa1510664cd33bae5197026ce516d7be70a6208800db
- Autenticacao de visitante e consulta somente leitura: PASS.
- Consulta de perfis existentes: PASS.
- Health publico e rejeicao de acesso nao autenticado: PASS.
- Configuracao privada persistida.
- Cloudflare Tunnel e Voxa preservados.
- Nenhuma restauracao do banco solicitada.

Frontend:
- Commit: 5d3c5530ce83f1f13a904a880273691b31ae5086.
- Deploy GitHub Actions: 52775421215, success.
- Job build: 13 segundos.
- Job deploy: 8 segundos.
- Lint: zero erros e avisos.
- Build: 54 modulos, 259 ms.
- JS: index-7H1JeAjS.js.
- CSS: index-pDZj6yju.css.
- Index e bundles publicos identicos aos locais.

### E17.3 - Homologacao em producao

Resultado confirmado pelo desenvolvedor: 4/4 PASS.

- Abertura direta da agenda pelo link privado.
- Remocao da chave da barra de endereco.
- Somente atividades confirmadas, sem edicao.
- Persistencia da sessao apos reabertura do site.

### Limites e operacao

- O link privado funciona como credencial de acesso.
- Seu compartilhamento concede acesso ao destinatario.
- A rotacao do codigo invalida os tokens anteriores,
  desde que o codigo antigo nao seja reutilizado.
- Nao existe revogacao individual de visitantes.
- Logout remove a sessao local.
- Nenhuma credencial registrada na documentacao.
- Aceitacao reportada nao equivale a certificacao
  independente em todos os dispositivos.

### Estado de retomada

- E17 integralmente concluida.
- CP006 consolida a publicacao e a homologacao.
- E10.1C.1 permanece suspensa.
- Pendencias anteriores de Safari/iPhone preservadas.
- Recuperacao apos reboot e retorno de energia pendentes.
- Backup recorrente, contingencia e recuperacao de
  desastre ainda requerem homologacao.
- Execucao real de prod-start e prod-stop pendente.
- Proxima demanda funcional a definir.
- Sincronizacao do indice global em etapa posterior.
