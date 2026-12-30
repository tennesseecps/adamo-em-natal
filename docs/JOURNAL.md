# Adamo em Natal - Journal

## 2026-12-21 | E01.1

- Git 2.52.0 e GitHub CLI 2.89.0 verificados.
- Autenticacao GitHub confirmada: tennesseecps.
- Repositorio publico adamo-em-natal criado.
- Clone local em E:\git\adamo-em-natal.
- Branch main publicada.
- Commit inicial: 00dd6c1.
- Working tree limpa.
- Mensagens stderr do Git nao representaram falhas.

## 2026-12-21 | E01.2

- Estrutura inicial de diretorios criada.
- Regras de exclusao e normalizacao Git definidas.
- STATE.md e JOURNAL.md inicializados.
- Arquitetura, roadmap e regras de trabalho persistidos.
- Regra imperativa PowerShell incorporada.
- Proximo passo: E01.3 - inicializar frontend.

## 2026-12-21 | E01.3

- Node.js v24.21.0 e npm 11.19.0 verificados.
- Frontend React + Vite + TypeScript inicializado.
- Tailwind CSS integrado.
- Pagina provisoria responsiva criada.
- Build e lint aprovados.
- Regra imperativa de comunicacao incorporada.
- Proximo passo: E01.4.

## 2026-12-21 | E01.4

- GitHub Pages habilitado.
- Workflow de build, lint e deploy criado.
- Publicacao automatica configurada na branch main.
- Primeiro deploy acionado pelo push.
- Proximo passo: E01.5.

## 2026-12-21 | E01.5

- Primeiro deploy concluido com sucesso.
- GitHub Actions run 50776980802 aprovado.
- Website, JavaScript e CSS retornaram HTTP 200.
- Titulo HTML validado.
- Nenhuma alteracao adicional de infraestrutura.
- E01 integralmente concluida.
- Proximo passo: E02 - Dados e Airtable.

## E02.3A - Importacao inicial do catalogo

- E02.1 e E02.2 concluidas.
- Importacao unica do Airtable aprovada.
- 51 atividades em 5 categorias.
- JSON e identificadores unicos validados.
- Registros privados e administrativos excluidos.
- Corrigida colisao entre funcao Git e git.exe.
- Proximo passo: E02.3B.

## E02.3B - Segundo lote do catalogo

- 70 novas atividades em 5 categorias.
- Acumulado: 121 atividades em 10 categorias.
- Registros anteriores preservados integralmente.
- Datas publicas de eventos mantidas em eventDate.
- Precos e links importados, sujeitos a revisao editorial.
- Proximo passo: E02.3C.

## E02.3C - Conclusao da importacao

- 61 novas atividades em 5 categorias.
- Acumulado: 182 atividades em 15 categorias.
- Registros anteriores preservados integralmente.
- Buggy e quadriciclo reunidos com subcategorias.
- Importacao unica concluida.
- Sincronizacao permanente dispensada.
- Proximo passo: E02.5, validacao publica.

## E02.5 - Conclusao da E02

- Catalogo publico acessivel via HTTPS.
- 182 atividades em 15 categorias.
- 182 identificadores unicos.
- Conteudo publicado identico ao catalogo local.
- Importacao unica concluida.
- Sincronizacao permanente dispensada.
- Proximo passo: E03, frontend mobile-first.

## E03.1 - Identidade visual

- Direcao AB aprovada.
- Tokens visuais e estilos globais implementados.
- Cinco componentes reutilizaveis.
- Suporte a foco por teclado e movimento reduzido.
- Nenhuma dependencia adicional.
- Lint e build aprovados.
- Proximo passo: E03.2.

## E03.2 - Navegacao e pagina inicial

- Estrutura de navegacao aprovada e implementada.
- Cinco areas com rotas por hash.
- Layout mobile-first e navegacao desktop.
- Pagina inicial com categorias e contagens dinamicas.
- Pesquisa e listagem inicial de atividades.
- Agenda, Mapa e Favoritos provisorios.
- Corrigida colisao com variavel automatica HOME.
- Arquivos da execucao parcial preservados.
- Lint e build aprovados.
- Catalogo original preservado e validado por SHA256.
- Proximo passo: validacao visual e E03.3.

## E03.3 - Catalogo, pesquisa e filtros

- Validacao visual da E03.2 aprovada pelo desenvolvedor.
- Pesquisa instantanea, normalizada e por multiplos termos.
- Filtros combinaveis e contagem dinamica de resultados.
- Ordenacao com quatro opcoes.
- Lista como padrao e grade alternativa.
- Parametros preservados na URL sem recarregar a pagina.
- Nenhuma dependencia adicional.
- Lint e build aprovados.
- Catalogo preservado por SHA256.
- Proximo passo: validacao funcional e E03.4.

## E03.4 - Paginas individuais e busca facetada

- Validacao funcional da E03.3 aprovada pelo desenvolvedor.
- Paginas individuais por identificador de atividade.
- Links compartilhaveis e retorno com filtros preservados.
- Busca facetada solicitada pelo desenvolvedor.
- Categorias e subcategorias limitadas aos resultados aplicaveis.
- Contagens dinamicas e tratamento de filtros incompativeis.
- Estrutura editorial preparada para E04.
- Eliminada duplicacao de estado entre filtros e rota.
- Primeira execucao interrompida por erro de sintaxe e avisos de memoizacao.
- Assinatura de routeHref corrigida.
- Memoizacao manual removida em favor de calculo direto.
- Lint e build aprovados.
- Catalogo preservado por SHA256.
- Proximo passo: validacao funcional e E03.5.

## E03.5 - Encerramento do frontend inicial

- Validacao funcional da E03.4 aprovada pelo desenvolvedor.
- Responsividade e navegacao aprovadas nas validacoes anteriores.
- Repositorio local e remoto sincronizados.
- Catalogo validado: 182 atividades, 15 categorias e 182 IDs unicos.
- Campos obrigatorios e categorias consistentes.
- SHA256 do catalogo: 54062051DD79298A1AD04B944FA59CB7A271ABE18A41DE2C0D9DE1F99E63BE99
- Lint sem avisos e sem erros.
- Build aprovado.
- Catalogo publicado identico ao local.
- Assets publicados verificados.
- E03 concluida.
- MVP1 concluido.
- Proximo passo: E04, enriquecimento editorial.

## E04.1 - Preparacao editorial

- Estrategia C aprovada pelo desenvolvedor.
- Metadados editoriais opcionais adicionados ao modelo TypeScript.
- Componente reutilizavel de fotografias com fallback.
- Catalogo preparado para imagens locais e creditadas.
- Paginas individuais preparadas para creditos, licencas e fontes.
- Avaliacoes, destaques, horarios e dicas praticas suportados.
- Referencias editoriais com data de consulta.
- Primeira execucao interrompida por aviso de Fast Refresh.
- Funcao safeExternalUrl movida para lib/urls.ts.
- Lint sem avisos e sem erros.
- Build aprovado.
- Catalogo original preservado por SHA256.
- Nenhuma informacao turistica adicionada nesta etapa.
- Nenhuma dependencia adicional.
- Proximo passo: E04.2, primeiro lote de pesquisa.

## E04.2A - Praias e trilhas

- Pesquisa editorial realizada em 2026-12-21.
- 14 praias e 3 trilhas enriquecidas.
- Descricoes autorais, localizacoes, destaques e dicas praticas.
- Referencias registradas individualmente no catalogo.
- Fontes oficiais e guias turisticos consultados.
- Dados nao confirmados permaneceram nulos.
- Fotografias reservadas para E04.3.
- 165 atividades fora do lote preservadas.
- Lint sem avisos e sem erros; build aprovado.
- SHA256 anterior: 54062051DD79298A1AD04B944FA59CB7A271ABE18A41DE2C0D9DE1F99E63BE99
- SHA256 atual: 11C4CF7063CAD737C5DC3FAD42DBF4CC2CAA0CB22A9065ED9B2F545E6F4E513A
- Cobertura editorial textual acumulada: 17/182.
- Proximo passo: validacao visual e E04.2B.

## E04.2B - Lagoas e por do sol

- Pesquisa editorial realizada em 2026-12-21.
- Apresentacao editorial do lote anterior aprovada.
- 10 lagoas e 8 atividades de por do sol enriquecidas.
- Referencias oficiais, academicas, jornalisticas e comerciais.
- Descricoes, localizacoes, destaques e dicas praticas.
- 164 atividades fora do lote preservadas.
- Restricoes ambientais e incertezas operacionais registradas.
- Fotografias reservadas para E04.3.
- Lint e build aprovados.
- SHA256 anterior: 11C4CF7063CAD737C5DC3FAD42DBF4CC2CAA0CB22A9065ED9B2F545E6F4E513A
- SHA256 atual: D63E43CC33212BDA6404A818D01EE8D0B04099293CEC5BD5D3FF36E14FCE2FFD
- Cobertura editorial textual acumulada: 35/182.
- Proximo passo: E04.2C.

## E04.2C - Atividades aquaticas

- Pesquisa editorial realizada em 2026-12-21.
- 16 atividades aquaticas enriquecidas.
- Descricoes, localizacoes, destaques e dicas praticas.
- Quatro roteiros autorais diferenciados de ofertas comerciais.
- Referencias de operadores, imprensa especializada, Idema e Marinha.
- Atividades com fonte unica: 6.
- Disponibilidade e condicoes operacionais ainda nao confirmadas.
- 166 atividades fora do lote preservadas.
- Fotografias reservadas para E04.3.
- Lint e build aprovados.
- SHA256 anterior: D63E43CC33212BDA6404A818D01EE8D0B04099293CEC5BD5D3FF36E14FCE2FFD
- SHA256 atual: C9DC7E6E311234B13F248807BAE7B37AFB1DE321767691C1882F24A6725A2C8F
- Cobertura editorial textual acumulada: 51/182.
- Proximo passo: E04.2D.

## E04.2D - Passeios terrestres e nauticos

- Pesquisa editorial realizada em 2026-12-21.
- 6 passeios de buggy, 7 de quadriciclo e 12 nauticos enriquecidos.
- Descricoes, localizacoes, destaques e dicas praticas.
- Referencias comerciais e normas oficiais de circulacao.
- Restricoes ambientais sazonais explicitadas.
- Ofertas nao confirmadas apresentadas com ressalvas.
- Atividades com fonte unica: 3.
- 157 atividades fora do lote preservadas.
- Fotografias reservadas para E04.3.
- Lint e build aprovados.
- SHA256 anterior: C9DC7E6E311234B13F248807BAE7B37AFB1DE321767691C1882F24A6725A2C8F
- SHA256 atual: DECE56213238FA36D488BFD07F679FC0D67BBF305758E2226E82DF310907127F
- Cobertura editorial textual acumulada: 76/182.
- Proximo passo: E04.2E.

## E04.2E - Gastronomia e danca

- Pesquisa editorial realizada em 2026-12-21.
- 18 restaurantes e 4 atividades de danca enriquecidos.
- 18 localizacoes originais preservadas e 4 adicionadas.
- Programacoes habituais registradas sem datas confirmadas.
- Referencias oficiais, jornalisticas, comerciais e academicas.
- Atividades com fonte unica: 10.
- Evidencia cadastral nao tratada como confirmacao operacional.
- 160 atividades fora do lote preservadas.
- Fotografias reservadas para E04.3.
- Lint e build aprovados.
- SHA256 anterior: DECE56213238FA36D488BFD07F679FC0D67BBF305758E2226E82DF310907127F
- SHA256 atual: C949428F699141555DD3743203D84CA52E695654E868282D8916C3E764274223
- Cobertura editorial textual acumulada: 98/182.
- Proximo passo: E04.2F.

## E04.2F - Historia, cultura e ciencia

- Pesquisa editorial realizada em 2026-12-21.
- 17 atividades historicas e culturais e 9 cientificas enriquecidas.
- 26 localizacoes adicionadas.
- Oito roteiros autorais.
- Cinco registros com horarios divulgados.
- Fontes institucionais priorizadas.
- Campos sustentados identificados nas referencias.
- Informacoes historicas diferenciadas de condicoes atuais de visitacao.
- Exposicao Gestos Populares identificada no periodo da viagem.
- Funcionamento festivo e recesso universitario nao confirmados.
- Atividades com fonte unica: 1.
- 156 atividades fora do lote preservadas.
- Fotografias reservadas para E04.3.
- Lint e build aprovados.
- SHA256 anterior: C949428F699141555DD3743203D84CA52E695654E868282D8916C3E764274223
- SHA256 atual: 57EB3245F7A25FD4818ABE9BAC906BAA7A144D0C2F2603B2AE941883A9D97C91
- Cobertura editorial textual acumulada: 124/182.
- Proximo passo: E04.2G.

## E04.2G - Compras e programacao cultural

- Pesquisa editorial realizada em 2026-12-21.
- 17 atividades de compras e 14 culturais enriquecidas.
- 17 localizacoes adicionadas e 14 preservadas.
- 12 datas originais preservadas.
- Precos e links originais preservados.
- Anuncios, divergencias e informacoes pendentes explicitados.
- Atividades com fonte unica: 18.
- 151 atividades fora do lote preservadas.
- Fotografias reservadas para E04.3.
- Lint e build aprovados.
- SHA256 anterior: 57EB3245F7A25FD4818ABE9BAC906BAA7A144D0C2F2603B2AE941883A9D97C91
- SHA256 atual: 8453FF20C5A8DC78EF43D5AF5C61404BD341C58697907C68C65EC3C21A5FC06A
- Cobertura editorial textual acumulada: 155/182.
- Proximo passo: E04.2H.

## E04.2H - Turismo esportivo e rural

- Pesquisa editorial realizada em 2026-12-21.
- 13 atividades esportivas e 14 rurais enriquecidas.
- 25 localizacoes adicionadas.
- Escalada indoor e Fazenda Sao Joao permanecem sem identificacao conclusiva.
- Dois registros preliminares sem referencias, explicitamente sinalizados.
- Atividades com fonte unica no lote: 6.
- 155 atividades fora do lote preservadas.
- Lint e build aprovados.
- SHA256 anterior: 8453FF20C5A8DC78EF43D5AF5C61404BD341C58697907C68C65EC3C21A5FC06A
- SHA256 atual: FEEFBC78F039CAA3D11148BB0FCD30F74F4FC0AA5DADEB0F5ADA2E7FBF731FCB

## Encerramento E04.2

- Oito lotes implementados.
- Cobertura textual: 182/182.
- Registros com referencias: 180/182.
- Categorias contempladas: 15/15.
- Integridade estrutural validada.
- Disponibilidade operacional nao integralmente confirmada.
- Pendencias editoriais mantidas para revisao posterior.
- Proximo passo: E04.3 - Fotografias autorizadas e creditadas.

## E04.3A.9 - Consolidacao

Data: 2026-12-21 09:04:26

Piloto fotografico E04.3A concluido.

- Descoberta inicial e consultas progressivas.
- Recuperacao de candidatos a partir do cache.
- Diagnostico de metadados e filtros.
- Implementacao e teste do classificador geografico.
- Revisao editorial de 61 candidatos e selecao de 14.
- Aplicacao com revalidacao de autoria e licencas.
- 14 fotografias distintas; 1150082 bytes.
- Catalogo: 182 atividades e 15 categorias preservadas.
- Conferencia visual aprovada pelo usuario.
- Ajuste dos cartoes clicaveis em lista e grade.
- Links independentes e teclado aprovados pelo usuario.
- Lint, build e integridade aprovados.

Limitacoes registradas no STATE.md.
Proxima etapa: E04.3B, outras 65 atividades prioritarias.

## E04.3B.1 - Suspensao e transicao para E05

Data: 2026-12-21 09:20:00

- Selecao de 65 atividades prioritarias aprovada.
- Quatro lotes definidos: B1=21, B2=12, B3=18, B4=14.
- Pipeline adaptado para selecao por IDs e perfis B1.
- Classificacao geografica e tematica implementada.
- Testes sinteticos e validacao fotografica aprovados.
- Descoberta interrompida por instabilidade do Commons.
- Nenhuma fotografia nova aplicada.
- Script adaptado preservado.
- Diretorio de revisao B1 vazio, sem manifesto.
- Catalogo permanece com 182 atividades e 14 fotos.
- Regras de continuidade e proporcionalidade consolidadas.
- E04 restante adiada por decisao do desenvolvedor.
- E05 definida como proxima frente ativa.
- E06 e E07 priorizadas para entrega antes da viagem.

Retomada: consultar STATE.md e iniciar E05.1.
A expansao fotografica permanece recuperavel.

## E05.1 - Backend operacional e integracao

Data: 2026-12-21.

- FastAPI, SQLite e Docker Compose implementados.
- Seis tabelas colaborativas inicializadas.
- Persistencia apos recriacao comprovada.
- Falha inicial no teste Python corrigida via stdin.
- Named Tunnel existente reutilizado.
- Rede compartilhada tennesseelabs-public criada.
- API publicada em adamo-api.tennesseelabs.com.br.
- HTTPS, CORS e preflight aprovados.
- Tunnel e Voxa preservados sem reinicializacao.
- Voxa web HTTP 200.
- Cliente API integrado ao frontend.
- Lint sem erros ou avisos; build aprovado.
- Modelo semicolaborativo aprovado.
- Catalogo e fotografias preservados.
- Verificacao funcional do Pages pendente.
- Proximo desenvolvimento: E05.2.


## E05.1 - Confirmacao final

Data: 2026-12-21.

- Commit 562a3bd publicado.
- Workflow Pages 50809473459 concluido com sucesso.
- Catalogo, fotografias e conectividade aprovados.
- E05.1 concluida.
- Tempo acumulado: 14min20s.
- Tempo decorrido: 19min10s.
- Estimativa original: 65-100min.

## E05.2 - Identificacao e autenticacao

Data: 2026-12-21.

- Opcao B aprovada: codigo compartilhado e codigo admin.
- Quatro participantes cadastrados no SQLite privado.
- Autenticacao e sessoes de 90 dias implementadas.
- Tokens armazenados como hash no banco.
- Codigos mantidos em arquivo .env ignorado pelo Git.
- Login, identidade, logout e permissoes validados.
- 18 verificacoes locais e externas aprovadas.
- HTTP 403 externo superado ajustando cliente de teste.
- Rate limit global implementado e validado.
- Frontend integrado com contexto React reutilizavel.
- Identificacao persistente via localStorage.
- Lint e build aprovados.
- Publicacao e verificacao visual em andamento.
- Proxima entrega: E06.1.


## E05.2 - Confirmacao final

Data: 2026-12-21.

- Commit f53dd61 publicado.
- Oito verificacoes visuais aprovadas pelo usuario.
- Identificacao, persistencia, troca de participante,
  acesso administrativo e logout confirmados.
- Catalogo e fotografias preservados.
- E05.2 concluida.
- Tempo decorrido aproximado: 14min33s.
- Estimativa original: 30-50min.

## E06.1 - Votos, favoritos e comentarios

Data: 2026-12-21.

- Inicio: 10:35:50.
- Backend colaborativo implementado e publicado.
- 182 IDs validos derivados do catalogo.
- Seis caminhos de API autenticados.
- Teste HTTP integrado: 13/13 aprovado.
- Dados temporarios removidos.
- Votacao e favoritos integrados ao frontend.
- Carregamento agregado das preferencias.
- Progresso e filtro de atividades sem voto.
- Pagina de favoritos implementada.
- Comentarios com autoria, edicao e exclusao.
- Lint e build aprovados.
- Publicacao e verificacao visual em andamento.
- Proxima entrega: E06.2.


## E06.1 - Confirmacao final

Data: 2026-12-21.

- Commit 70a2bce publicado.
- Oito verificacoes visuais aprovadas.
- Votos, favoritos e comentarios operacionais.
- E06.1 concluida.
- Tempo total aproximado: 11min20s.
- Estimativa original: 30-50min.

## E06.2 - Ranking coletivo

Data: 2026-12-21.

- Inicio: 10:48:01.
- Soma dos pontos aprovada pelo usuario.
- Endpoint autenticado implementado.
- Agregacao e classificacao das 182 atividades.
- Empates e ausencia de voto tratados.
- Testes de agregacao: 11/11 aprovados.
- Dados reais preservados.
- Pagina de ranking implementada.
- Indicadores, distribuicao e filtros.
- Navegacao principal atualizada.
- Lint e build aprovados.
- Publicacao e validacao visual em andamento.
- Proxima entrega: E07.1.


## E06.2 - Confirmacao final e encerramento da jornada

Data: 2026-12-21.

- Commit funcional: 525d221.
- Oito verificacoes visuais aprovadas.
- Ranking coletivo operacional em producao.
- E06.2 concluida.
- Duracao aproximada: 5min14s.
- Estimativa original: 20-35min.

Balanco E05-E06:
- Quatro entregas concluidas e aprovadas.
- Tempo acumulado: 50min17s.
- Tempo corrido: 51min34s.
- Estimativa original: 125-200min.
- Reducao frente ao minimo estimado: 59,8%.
- Autenticacao: 18/18.
- Colaboracao: 13/13.
- Ranking: 11/11.
- Verificacoes visuais: 27/27.

Aprendizados consolidados no STATE:
- Proporcionalidade arquitetural.
- Governanca enxuta.
- Agrupamento de operacoes.
- Scripts integrais nas correcoes.
- Testes essenciais.
- Estimativas recalibradas.
- Comunicacao objetiva.
- Persistencia documental minima.

Commit documental excepcional autorizado
para encerramento e transferencia de conversa.

Proxima jornada: E07.
Ponto de retomada: discussao funcional E07.1.
Backup SQLite permanece prioritario e pendente.
Enriquecimento fotografico permanece suspenso.


## 2026-12-21 - E07.0 e E07.1

Inicio operacional: 11:10:23.
E07.0: backup SQLite consistente.
E07.1A: 11:10:59 a 11:14:13.
E07.1B: 11:14:13 a 11:16:25.
E07.1C: 11:16:25 a 11:18:08.
E07.1D: validacao manual aprovada em oito cenarios.

Entregas:
- API de propostas autenticadas.
- Agenda coletiva e atividades personalizadas.
- Integracao com catalogo, detalhes e ranking.
- Edicao e retirada de propostas pendentes.
- Separacao entre planejamento e agenda oficial.
- Controle de visibilidade do codigo de acesso.

Aprendizados:
- Preview local exige origem CORS explicitamente autorizada.
- Testes isolados da API podem usar Uvicorn e urllib sem adicionar dependencias.
- Backup SQLite deve utilizar a API nativa de backup, preservando consistencia em WAL.
- Manter testes proporcionais ao projeto pessoal.

Validacao: backend 8/8; frontend lint/build OK;
aceitacao manual 8/8. Propostas de teste retiradas.
Proximo passo: E07.2.


## 2026-12-21 - E07.2

- 11:31:23 - Inspection and consistent SQLite backup.
- 11:32:01 - Nullable schedule migration; 5/5 tests passed.
- 11:32:31 - Frontend unscheduled section; lint/build passed.
- 11:33:09 - Backend deployment and transactional import completed.
- Eight confirmed records imported; seven without complete schedule.
- Pre-import and post-import backups verified.
- Manual visual acceptance: 5/5.
- User approved commit and publication.
- Decision: confirmation and scheduling are independent concepts.
- No new dependencies, services or auxiliary tables.
- Next: E07.3 administrative agenda controls.
- Consolidation started: 11:37:21
- Elapsed before consolidation: 00:05:58

## E07.3 - Administracao da agenda

Data: 2026-12-21.

- 11:39:03: inicio, inspecao de permissoes e backup.
- 11:39:32: implementacao da API administrativa.
- 11:40:47: testes isolados aprovados, 8/8.
- 11:44:16: inspecao direcionada do frontend.
- 11:45:22: interface implementada, lint e build aprovados.
- 11:46:04: backend publicado, integridade confirmada.
- Aceitacao funcional e visual aprovada pelo usuario: 9/9.
- 2026-12-21 11:49:48 : limpeza de registros ficticios e consolidacao.

Tempo acumulado ate a consolidacao: 00:10:45.
Estimativa original: 11 a 17 minutos.

Decisoes de implementacao:

- Reutilizacao do formulario de propostas.
- Controles administrativos dentro da agenda.
- Recusadas e canceladas em secao recolhivel.
- Restauracao de canceladas diretamente como confirmadas.
- Nenhuma dependencia ou servico adicional.
- Nenhuma alteracao no Cloudflare Tunnel.

Publicacao do frontend solicitada via push para main.
Propagacao do GitHub Pages ainda a verificar.

## E07.4 - Custos e reservas

Data: 2026-12-21.

### E07.4A - Backend

- Inicio: 11:55:10.
- Termino: 11:57:02.
- Duracao: aproximadamente 1min52s.
- Migracao aditiva e idempotente.
- Endpoint PATCH /agenda/admin/{item_id}/details.
- Validacao de custos, quantidade e reservas.
- Testes isolados: 8/8 aprovados.
- Producao preservada durante os testes.

### E07.4B - Formulario e cartoes

- Retomada: 13:39:48, apos interrupcao.
- Build aprovado: 13:41:58.
- Formulario administrativo independente do agendamento.
- Exibicao de detalhes nos cartoes da agenda.
- Lint sem erros ou avisos.

### E07.4C - Painel financeiro

- Execucao: 13:42:45 a 13:42:46.
- Terceira aba integrada.
- Consolidacao das atividades confirmadas.
- Lint e build aprovados.

### E07.4D - Validacao e publicacao

- Backend publicado: 13:43:14 a 13:43:20.
- Health local e publico: HTTP 200.
- Endpoint administrativo sem autenticacao: HTTP 401.
- Migracao real e integridade aprovadas.
- Aceitacao visual: 8/8 confirmados pelo usuario.
- Limpeza exclusiva do registro ficticio TESTE-E074.
- Oito atividades confirmadas preservadas.
- Backups preventivo e final realizados.
- Documentacao consolidada: 2026-12-21 13:52:06.
- Confirmacao da publicacao frontend permanece pendente.

### Aprendizados

- Usar stdin para scripts Python executados pelo PowerShell 5.1.
- Preservar distincao entre custo gratuito e desconhecido.
- Manter edicao financeira separada do agendamento.
- Nao calcular media individual global sem participacao nominal.
- Separar interrupcoes do tempo efetivo de engenharia.

## E09.2D.1-D.3 - Persistencia incremental

Data: 2026-12-21 14:16:19.

- Confirmacao final da publicacao E07 registrada.
- Inventario gastronomico: 18 atividades.
- Pesquisa intermediaria: 12 fichas, lotes 1 e 2.
- Persistencia em JSON local fora do repositorio.
- Arquivo: E:\backups\adamo-em-natal\enrichment-research.json
- SHA256: 8C0DDC4DF30868FEC62EFB4B9C66331D1781DC51DF857DD7D81101929B143648
- Validacao estrutural e vinculo ao catalogo: 12/12.
- Seis atividades pendentes identificadas.
- Restricoes de reutilizacao verificadas nos termos do Google Maps Platform, Tripadvisor e Restaurant Guru.
- Decisao conservadora: nao publicar notas, contagens ou sinteses derivadas sem revisar permissao.
- Nenhuma alteracao no catalogo, frontend, backend ou SQLite.
- Dados reconstruidos dos relatorios aprovados; fontes nao reabertas nesta operacao.
- Proximo passo: E09.2E.

## E09.2E-F - Lote 3 e consolidacao

Data: 2026-12-21 14:28:04.

- Seis atividades restantes pesquisadas.
- Fontes publicas consultadas e referencias registradas.
- Pesquisa gastronomica: 18/18.
- Preservacao das 12 fichas anteriores validada por comparacao estrutural serializada.
- Backup: E:\backups\adamo-em-natal\enrichment-research.json.before-lot3-20261221-142804-242.bak
- Arquivo consolidado: E:\backups\adamo-em-natal\enrichment-research.json
- SHA256: 8D77A3DEAD5EA19587B719E2F19E2211D4D26A9DB520BD13CD3AACBC617B94DB
- Restricoes de publicacao mantidas.
- Identidade, horarios e precos incertos explicitamente sinalizados.
- Producao inalterada.
- Proxima etapa: E09.3.

## 2026-12-21 - E09.3A concluida

- Inspecao das 18 fichas e correspondencia com catalogo.
- Revisao editorial e verificacao complementar em tres lotes.
- Gerador conservador evoluido para schemaVersion 2.
- Aprovacao editorial e candidato mantidos localmente.
- Testes essenciais 8/8, incluindo rejeicao de campos
  restritos, estruturas aninhadas e IDs duplicados.
- Candidato SHA256: 37E8031B6DD0135288B4D9F9EF9A85B78838F4A6EB2D0A9A85D7259936A44903
- Producao inalterada.
- Proximo passo: E09.3B.

### 2026-12-21 - E09.3B checkpoint

- B.1: inspected existing frontend components at 14:42.
- B.2: enrichment model and local loader validated at 14:43.
- B.3: compact Explore cards implemented at 14:44.
- B.4: production isolation passed.
- B.4a: diagnosed Vite command-lock caused by existing dev process.
- B.4b/B.4c: existing server reuse and controlled restart workflow.
- User explicitly approved visual acceptance: 8/8.
- B.5: final lint, build, isolation checks and checkpoint commit.
- Candidate data remains local; no production data publication.
- Lesson: check existing Vite instances before starting another.
- Lesson: capture stdout and stderr during server startup.
- Next: E09.3C.

### 2026-12-21 - E09.3C checkpoint

- C.1: existing detail page inspected at 14:53:43.
- C.2: editorial component implemented at 14:54:54.
- C.2: build passed; lint reported two Fast Refresh warnings.
- C.3: integration completed at 14:56:08.
- C.3: formatting functions extracted; both warnings resolved.
- User requested clickable address and mobile WhatsApp links.
- Google Maps, WhatsApp and telephone links integrated.
- C.4: user explicitly approved visual acceptance, 10/10.
- C.5: final validation, documentation and checkpoint commit.
- No publication of editorial candidate data.
- Next: E09.3D.

## E09.5 - Gastronomy deployment candidate

- Date: 2026-12-21 17:32:54.
- E09.4 completed nine incremental research batches.
- E09.5 implemented schema V3, gastronomy detail
  component and public enrichment dataset.
- All 18 activities processed incrementally with backups.
- 32 price references retained with limitations.
- Corrected Manary schedule caveat and Pau Brasil
  menu description and channel-specific pricing notes.
- Original candidate and private research preserved.
- Production integration prepared.
- Build and publication checks follow in this operation.
- Live user acceptance remains pending.
- Public SHA256: 27F708147DF83EF77F46087C8E6859492EB227C3CB1ACF76F36C6EC12882CE2A.

## E09.6 - Gastronomy release closure

- Closed: 2026-12-21 17:41:12.
- Functional commit 625d08f pushed at 17:33:23.
- Live acceptance: 9/9, confirmed by the user.
- All gastronomy checks and collaboration regressions
  approved by the user.
- E09.3A: 7m38s.
- E09.3B: 10m36s.
- E09.3C: 5m29s.
- E09.4: approximately 20 minutes.
- E09.5 implementation, observed active windows:
  approximately 20 minutes, excluding interruptions.
- Live testing duration not independently measured.
- Total elapsed time not treated as active work time.

### Lessons retained

- Persist research and editorial candidates incrementally.
- Preserve private research outside the public repository.
- Use explicit publication field allowlists.
- Separate historical prices from current quotations.
- Technical integrity does not establish factual accuracy.
- Keep tests proportional to a single-developer project.
- Remove unused imports after deleting Vite middleware.
- Pass Python source through stdin in PowerShell 5.1.
- Normalize documentation EOF before git diff --check.
- Recover from partial failures without repeating
  successful integration or build operations.
- Record acceptance and documentation with minimal overhead.

## 2026-12-21 18:33:28 - E10.1B.6D.6B - Trail release

- E10.1B.1-B.5: research, inventory and editorial selection.
- 31 initial candidates; 14 selected trail activities.
- E10.1B.6A-C: catalog integration, typed UI and validation.
- E10.1B.6D.1: local visual acceptance.
- E10.1B.6D.2-3: editorial review and conservative corrections.
- Editorial consolidation: 18:29:40-18:29:41.
- Pre-deploy inspection: 18:30:33-18:30:34.
- Initial backend deploy blocked by Docker mount inspection.
- Corrected inspection using Docker JSON output.
- Backend deploy: 18:31:46-18:31:52.
- Backup integrity, health and ID validation passed.
- SQLite volume and Cloudflare Tunnel preserved.
- Initial frontend release blocked by PowerShell count validation.
- Python diagnostic at 18:32:58 confirmed dataset integrity.
- Frontend publication initiated with corrected validation.
- Full independent source audit and public acceptance pending.

## 2026-12-21 18:42:29 - E10.1B.8 trail closure

- Functional release: a2c3dfb.
- Frontend push completed at 18:33:31.
- Initial public acceptance timed out at 18:38:03
  because raw file hashes did not match.
- JSON semantic comparison replaced raw-byte comparison.
- Line-ending normalization is a plausible explanation
  for the hash mismatch, not independently confirmed.
- Corrected public acceptance: 18:38:45-18:38:47.
- Public catalog: 193 activities, 14 trails, 15 categories.
- Pipa internal routes: 12.
- Public catalog and gastronomy content identical.
- Current frontend bundle verified.
- Backend local health check passed.
- User confirmed functional acceptance: 4/4.
- No additional functional deployment required.
- Editorial and backup restoration limitations retained.
- E10.1B closed within approved scope.
- Next stage: E10.1C sunset enrichment.

Engineering lessons:
- Inspect Docker mounts through JSON rather than quoted
  Go templates in Windows PowerShell.
- Validate JSON arrays and catalog invariants with Python.
- Compare public JSON semantically when line-ending
  normalization can affect raw file hashes.
- Preserve technical acceptance and factual verification
  as separate validation dimensions.

## 2026-12-21 18:53:24 - D01 custom domain release

- User selected natal.tennesseelabs.com.br.
- E10.1C temporarily suspended.
- DNS configured and resolved successfully.
- Backend CORS expanded without removing old origin.
- Database backup completed with integrity check.
- API container rebuilt; volume and tunnel preserved.
- HTTP 403 diagnosed as Cloudflare error 1010.
- Public CORS verified with browser user-agent.
- No security rules changed.
- Vite root base configured.
- Frontend lint: zero errors and warnings.
- Frontend build: 53 modules.
- GitHub Pages custom domain DNS check successful.
- Frontend deployment initiated by this release.
- Public acceptance pending.

## 2026-12-21 18:58:27 - D01.8 custom domain closure

- Release commit: 0149d02.
- Canonical frontend migrated to natal.tennesseelabs.com.br.
- User confirmed functional acceptance: 6/6.
- HTTPS and legacy URL redirect verified.
- Current frontend bundle verified.
- Public datasets semantically identical to local datasets.
- Backend health confirmed.
- Prior CORS validation remains valid.
- Existing SQLite volume and tunnel preserved.
- No additional functional deployment required.
- Backup restoration remains untested.
- D01 closed.
- E10.1C resumed.

Engineering lessons:
- GitHub Pages custom domains require compatible base paths.
- Preserve both frontend origins during domain transitions.
- Diagnose edge security responses separately from CORS.
- Verify public JSON content rather than raw file hashes.
- Keep frontend domain changes independent of backend
  infrastructure and persistent data.

## 2026-12-21 20:04:50 - E11 - Redesign da abertura

- Mosaico editorial implementado com quatro imagens.
- Contadores e botao promocional removidos.
- Busca e categorias preservadas.
- Preview local corrigido e recursos HTTP 200.
- Aceitacao visual confirmada pelo usuario.
- Build oficial aprovado; integridade 5/5.
- Direitos de uso declarados pelo responsavel.
- E11.2C.2: 1,31 segundos.
- E11.2D.1: 2,73 segundos.
- E11.3A: 1,31 segundos.
- Publicacao encaminhada neste commit.
- Confirmacao em producao ainda pendente.

## 2026-12-24 - E12: incidente e resiliencia

- E12.1: coleta de logs do backend, 2.17s.
- E12.2: coleta do Cloudflare Tunnel, 0.14s.
- E12.3: inspecao do codigo no GitHub, somente leitura.
- E12.4A: implementacao em api.ts, 0.25s.
- E12.4B: harness inicial falhou na importacao TypeScript.
- E12.4B-R1: 14/14 testes PASS; lint PASS; build bloqueado
  por TS1294 (erasableSyntaxOnly). Tempo: 26.6s.
- E12.4B-R2: corrigido construtor ApiHttpError; smoke test
  bloqueado pelo escaping do PowerShell. Tempo: 0.09s.
- E12.4B-R3: dois smoke tests PASS, lint PASS, build PASS.
  Tempo: 7.62s.
- Bundle validado: index-eqH9Tktv.js.
- Causa original do incidente nao determinada.
- Nenhuma alteracao no backend, banco ou infraestrutura.

## 2026-12-24 - CP002: consolidacao E12/E13

- E12.4C: publicacao funcional, 4.67s.
- E12.4D: primeira verificacao anterior a confirmacao
  do deploy; GitHub Actions posteriormente confirmado.
- Deploy run 51590628354: success, 58s.
- Bundle esperado confirmado em producao; API e DB OK.
- E13.1: correlacao de logs, 0.5s.
- E13.2: inspecao de auth.ts, api.ts, main.py,
  index.html e vite.config.ts, somente leitura.
- E13.3: verificacao CORS, 3/3 HTTP 200, 0.9s.
- E13.4: testes comparativos BrowserStack e TestingBot.
- Evidencia direta: Safari iOS 18, POST
  /auth/participants HTTP 200, bundle index-eqH9Tktv.js,
  Cloudflare BRU, 13:33:21 UTC.
- Teste complementar reportado como bem-sucedido.
- Decisao: suspender novas alteracoes especulativas;
  aguardar retorno dos usuarios reais.
- Nenhuma alteracao funcional durante E13.
- Nenhuma alteracao no backend, SQLite ou infraestrutura.
- Retomada prevista: E10.1C.1.

## 2026-12-26/27 - Migracao da producao

- Adotada arquitetura com servidor local dedicado
  a producao e estacao de desenvolvimento reservada
  para desenvolvimento e contingencia.
- Imagem do backend e configuracao operacional
  transferidas para o servidor de destino.
- Escritas interrompidas na origem antes do backup
  definitivo do SQLite.
- Backup de 49152 bytes criado com integridade OK.
- Transferencia validada por tamanho e SHA256.
- Banco restaurado no destino com integridade OK.
- Backend de destino validado antes da ativacao
  do conector de producao.
- Cutover definitivo concluido em 26/12/2026.
- URLs publicas e configuracao remota do tunnel
  preservadas.
- Health local e publico aprovados.
- Funcionamento publico confirmado pelo usuario.
- Containers antigos de producao desativados
  na origem, sem exclusao dos dados.
- Politica unless-stopped aplicada no destino.
- Configuracao operacional do Compose validada.
- Compartilhamentos temporarios de transferencia
  removidos apos a migracao.
- Comandos PowerShell de administracao instalados.
- Status, health e resources validados.
- Start e stop verificados apenas em modo WhatIf.
- Configuracoes de energia e inicializacao
  automatica preparadas para operacao permanente.
- Recuperacao apos reboot, retorno de energia,
  backup recorrente e contingencia ainda pendentes.
- Nenhuma alteracao funcional no frontend ou backend.
- Proxima atividade funcional preservada: E10.1C.1.

Licoes operacionais:

- Utilizar backup consistente do SQLite, nao copia
  indiscriminada do arquivo de banco em uso.
- Validar integridade e transferencia antes do cutover.
- Evitar instancias concorrentes com bancos divergentes.
- Preservar a origem desativada ate homologar
  a estrategia de recuperacao.
- Distinguir configuracao de inicializacao automatica
  de recuperacao efetivamente testada.


## CP004 - 27/12/2026 - Redesign UX/UI da agenda

Objetivo:
Reduzir o esforco de navegacao entre os dias da viagem
e melhorar o aproveitamento da tela no celular.

Atividades realizadas:
- Inspecao do fluxo de navegacao e dos componentes.
- E14.1: seletor temporal e visualizacao diaria.
- E14.2: visao geral compacta da viagem.
- E14.3: compactacao do cabecalho e dos cards,
  recolhimento de atividades a agendar e administracao.
- E14.4: aceitacao integrada pelo desenvolvedor.
- E14.4.1: correcao do retorno contextual da atividade.

Decisoes:
- Priorizar navegacao temporal em vez de uma lista
  vertical de todos os dias.
- Utilizar sessionStorage e details/summary nativos.
- Preservar modos Planejamento, Oficial e Custos.
- Concentrar a validacao funcional no encerramento.
- Nao introduzir mocks, dependencias ou infraestrutura
  adicional de testes.
- Suspender temporariamente E10.1C.1.

Resultados e evidencias:
- E14.1 e E14.2 compiladas e reconciliadas.
- E14.3: 13 patches aplicados; lint e build aprovados.
- E14.4: oito dos nove criterios aprovados inicialmente.
- Retorno da atividade direcionava ao catalogo geral.
- E14.4.1: origem=agenda e retorno contextual.
- Reteste final aprovado pelo desenvolvedor.
- Validacao estatica final: zero erros e avisos.
- Build final: 194 ms; 53 modulos.
- JS: index-CbEqoG3J.js, 326.24 kB, gzip 94.68 kB.
- CSS: index-DwIm7L8D.css, 28.79 kB, gzip 6.39 kB.

Limitacoes:
- Operacoes colaborativas de escrita nao retestadas.
- Nenhuma alteracao em dados de producao.
- Aceitacao visual local nao equivale a homologacao
  independente em todos os dispositivos.

Arquivos tecnicos:
- frontend/src/pages/Agenda.tsx
- frontend/src/pages/ActivityDetail.tsx
- frontend/src/lib/navigation.ts

Persistencia:
- Commit unico de codigo e documentacao em main.
- SHA e resultado do deploy a confirmar pelo relatorio
  de publicacao.
- Sincronizacao Airtable posterior a verificacao remota.

Proximo passo:
Confirmar deploy e sincronizar o indice global.
E10.1C.1 permanece suspensa.

## E15 - Disponibilidade por periodo

Data: 2026-12-28 12:19:51 -03:00.

- E15.1 iniciada em 28/12/2026 as 12:09:27 BRT.
- Implementacao e validacao estatica: 10,75 segundos.
- Dois arquivos funcionais alterados.
- Lint sem erros ou avisos; build aprovado.
- Agrupamento temporal e atalho de agendamento.
- Formulario existente reutilizado com initialPeriod.
- Tratamento de atividades de dia inteiro e propostas.
- E15.2: tentativa de homologacao local impedida
  pela autenticacao; causa nao investigada.
- Desenvolvedor dispensou a homologacao local
  e autorizou validacao diretamente em producao.
- E15.3: codigo e documentacao publicados em commit unico.
- Deploy e bundles publicos a verificar nesta operacao.
- Aceitacao funcional permanece pendente.
- Nenhuma alteracao no backend, banco ou infraestrutura.

Proximo passo:
E15.4 - homologacao funcional em producao.

## E16 - UX mobile da viagem

Data: 2026-12-28 14:48:14 -03:00.

### Encerramento funcional E15

- Publicacao em 28/12/2026.
- Commit: 82bd572459b7d922db90275629ac83e65c20e754.
- Deploy: 52324588764.
- Publicacao e verificacao: 48,53 segundos.
- HTTP 200 e integridade SHA256 dos bundles aprovados.
- Homologacao funcional posterior: 7/7, sem ressalvas
  informadas pelo desenvolvedor.

### E16.1-E16.5

- Implementacao local em 28/12/2026, as 14:46:49 BRT.
- Navegacao temporal, dias recolhiveis, ocupacao,
  detalhes, recuperacao da rolagem, agendamento
  em periodos ocupados e filtro de disponibilidade.
- Um arquivo funcional alterado.
- Diff: 335 insercoes e 156 exclusoes.
- Blob: a1ba4687f9c246382fa751bdf44f2c1f35e0a931.
- Lint e build aprovados em 3,4 segundos de operacao.
- Fluxo de agendamento E15 preservado no codigo.
- Homologacao local dispensada pelo desenvolvedor,
  considerando impedimento anterior de autenticacao.

### E16.6

- Publicacao autorizada com documentacao no mesmo commit.
- Deploy e verificacao publica a confirmar pelo relatorio.
- Homologacao funcional E16 ainda pendente.
- Nenhuma alteracao no backend, banco ou Airtable.

Proximo passo:
E16.7 - homologacao funcional em producao.

## CP005 - Consolidacao E15/E16

Data: 2026-12-28 15:28:05 -03:00.

### E15 - Disponibilidade por periodo

- Commit: 82bd572459b7d922db90275629ac83e65c20e754.
- Deploy: 52324588764, success.
- HTTP 200 e integridade publica SHA256 confirmados.
- Publicacao e verificacao: 48,53 segundos.
- Homologacao funcional reportada: 7/7.

### E16 - UX mobile da viagem

- Implementacao local: 3,4 segundos.
- Commit: 0349215d52b466a8abe4ea9bafb0edbb2eed6652.
- Deploy: 52351189319, success.
- Job build: 13 segundos.
- Job deploy: 8 segundos.
- Publicacao e verificacao: 48,25 segundos.
- Conclusao E16.6: 2026-12-28T14:49:00.0242478-03:00.
- Frontend HTTP 200.
- SHA256 dos bundles publicos identicos aos locais.
- Worktree limpa apos publicacao.

### E16.7 - Homologacao funcional

Resultado informado pelo desenvolvedor: 11/11 PASS.

1. Navegacao rapida entre todas as datas.
2. Faixa de datas acessivel durante a rolagem.
3. Expansao e recolhimento dos dias.
4. Indicadores de ocupacao corretos.
5. Acesso direto aos detalhes.
6. Retorno preservando a posicao de rolagem.
7. Agendamento adicional em periodos ocupados.
8. Agendamento em periodos vazios preservado.
9. Filtro de periodos disponiveis.
10. Propostas e atividades de dia inteiro consideradas.
11. Layout e areas de toque adequados no celular.

Nenhuma ressalva informada.

### E16.8 - Consolidacao documental

- CP005 consolida E15 e E16.
- Preservacao integral dos registros anteriores.
- Homologacao local dispensada por autorizacao
  expressa diante do impedimento de autenticacao.
- A aceitacao reportada nao equivale a certificacao
  independente em todos os dispositivos.
- Nenhuma nova alteracao funcional.
- Nenhuma alteracao no backend, banco ou Airtable.
- Pendencias operacionais e Safari/iPhone preservadas.
- E10.1C.1 permanece suspensa.
- Sincronizacao do indice global em etapa posterior.

## 2026-12-30 - E17.1 e preparacao da publicacao E17.2

- Autenticacao exclusiva para visitante, sessao de 90 dias
  revogavel por rotacao do codigo; sem migracao SQLite.
- API de agenda confirmada com campos permitidos.
- Frontend somente leitura com UX E16 preservada.
- E17.1E integrada: PASS, 17 operacoes bloqueadas,
  perfis existentes preservados e limpeza concluida.
- E17.1F-R1: link privado, captura e limpeza do fragmento;
  testes de unidade, lint e build aprovados no Ryzen.
- Validacao adicional local do link dispensada por decisao
  do desenvolvedor. Homologacao em producao pendente.
- Publicar backend primeiro; frontend somente depois
  da verificacao da API. CP006 apos homologacao.

## CP006 - 30/12/2026 - Acesso privado de visitante

Consolidacao: 2026-12-30 18:12:10 -03:00.

### Implementacao E17.1

- E17.1A-R2: autenticacao exclusiva validada.
- E17.1B: API de agenda confirmada e isolamento.
- E17.1C: sessao e identificacao no frontend.
- E17.1D-R5: interface de visitante somente leitura.
- E17.1E: validacao integrada aprovada.
- Isolamento de 17 operacoes existentes validado.
- Perfis existentes e rotacao de codigo testados.
- E17.1F-R1: link privado com autenticacao automatica.
- Testes do link, lint e build aprovados.
- Validacao adicional local dispensada pelo desenvolvedor
  em favor da homologacao direta em producao.

### Publicacao E17.2

- Primeira tentativa interrompida por validacao de escopo.
- Guarda de workflows corrigida para considerar .gitkeep.
- Nenhum commit criado na tentativa interrompida.
- Backend publicado primeiro, commit:
  8978ddb97ed4336c1147d5dfb17a09d00497e946.
- Backup consistente do SQLite criado no Asus.
- Integridade, autenticacao, leitura e health aprovados.
- Configuracao privada persistida.
- Tunnel e Voxa preservados.
- Frontend publicado posteriormente, commit:
  5d3c5530ce83f1f13a904a880273691b31ae5086.
- Deploy 52775421215 aprovado.
- Build e deploy: 13 e 8 segundos nos respectivos jobs.
- Index, JS e CSS publicos: MATCH.

### Homologacao E17.3

- Desenvolvedor confirmou 4/4 PASS.
- Acesso direto, limpeza da chave, somente leitura
  e persistencia da sessao aprovados.

### Encerramento E17.4A

- Consolidacao documental do CP006.
- Nenhuma nova alteracao funcional.
- Nenhuma repeticao dos testes homologados.
- Historico anterior preservado.
- Credenciais excluidas da documentacao.
- Pendencias operacionais anteriores mantidas.
- Sincronizacao Airtable reservada para E17.4B.
