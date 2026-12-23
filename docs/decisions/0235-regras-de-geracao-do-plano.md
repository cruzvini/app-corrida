# ADR 0235: Regras de geração do plano, com o longão como eixo

- **Status:** Aceita
- **Data:** 2026-12-22
- **Revisa:** [ADR 0044](0044-detalhamento-semanal-na-rotina-das-22h.md) (início da semana) e [ADR 0198](0198-contador-da-frequencia.md) (aviso de dias com duas atividades)
- **Complementa:** [ADR 0022](0022-ia-propoe-regras-validam-plano.md), [ADR 0023](0023-plano-inteiro-com-detalhe-progressivo.md), [ADR 0043](0043-data-de-inicio-escolhida-no-setup.md), [ADR 0097](0097-frequencia-semanal-sem-dias-fixos.md), [ADR 0104](0104-prazo-sugerido-pelas-regras.md), [ADR 0137](0137-outras-atividades-como-registro-de-carga.md) e [ADR 0216](0216-treino-sem-meta-de-pace.md)

## Contexto

O provedor local precisa de regras com números para propor o plano, e o motor precisa dos limites para validá-lo. Os ADRs deixaram esses números para o épico do motor de regras. Os ADRs 0043 e 0044 também discordam sobre a semana: um admite a primeira parcial, o outro a começa no dia de início.

## Decisão

- **Semana de segunda a domingo**, com a primeira podendo ser parcial. O dia de início sempre tem corrida.
- **O longão é o eixo.** Tudo sai dele: a corrida leve é uma fração, e o volume é a soma. Ele sobe no máximo 10% (ou 0,5 km) por semana de carga, com descarga a cada 4ª semana e polimento de 1 a 3 semanas conforme a distância.
- Prazo com folga **estica** a sequência, repetindo distâncias, em vez de chegar cedo ao pico.
- Quem está começando passa por 9 etapas de corrida e caminhada.
- Dias fixos por número de corridas, sem puxados seguidos, sem treino de perna na véspera de puxado e com pelo menos 1 dia livre sempre que couber.
- Os números ficam nas RN-14 a RN-32 de [`1-produto.md`](../entregas/001-meu-plano-no-celular/1-produto.md) e, no código, num só arquivo de parâmetros do motor de regras.

## Consequências

- Um eixo só deixa a geração simples de explicar e de testar: a lista de invariantes é a RN-31.
- Um estudo de 2025 com 5.200 corredores liga lesão ao salto de uma corrida em relação à maior dos últimos 30 dias, e não à variação do volume semanal (fonte no parecer). Por isso o limite está no longão.
- Vários números são ponto de partida e vão mudar com o uso. Eles não substituem orientação profissional.
- A IA, quando entrar, propõe dentro dos mesmos limites.
