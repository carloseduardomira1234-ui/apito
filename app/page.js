import Link from 'next/link';

const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
const TZ = 'Europe/Lisbon';

const dayOf = (d) => new Date(d).toLocaleDateString('sv-SE', { timeZone: TZ });
const addDays = (day, n) => {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const hora = (d) =>
  new Date(d).toLocaleTimeString('pt-PT', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const titulo = (day) =>
  new Date(day + 'T12:00:00Z').toLocaleDateString('pt-PT', {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long'
  });

async function getMatches(day) {
  const from = addDays(day, -1) + 'T00:00:00Z';
  const to = addDays(day, 2) + 'T00:00:00Z';
  const url = `${SB_URL}/rest/v1/matches?select=*&utc_date=gte.${from}&utc_date=lt.${to}&order=utc_date.asc`;
  const res = await fetch(url, { headers: { apikey: SB_KEY }, next: { revalidate: 60 } });
  if (!res.ok) throw new Error('Não foi possível ler os jogos (' + res.status + ')');
  const rows = await res.json();
  return rows.filter((m) => dayOf(m.utc_date) === day);
}

function estado(m) {
  if (m.status === 'FINISHED') return { texto: 'Terminado', res: true };
  if (m.status === 'IN_PLAY' || m.status === 'PAUSED') return { texto: 'Ao vivo', res: true, live: true };
  if (m.status === 'POSTPONED') return { texto: 'Adiado', res: false };
  if (m.status === 'CANCELLED') return { texto: 'Cancelado', res: false };
  return { texto: 'Por jogar', res: false };
}

export default async function Page({ searchParams }) {
  if (!SB_URL || !SB_KEY) {
    return <p>Falta configurar SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY nas variáveis de ambiente.</p>;
  }

  const hoje = dayOf(new Date());
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(searchParams?.dia || '') ? searchParams.dia : hoje;
  const filtro = searchParams?.c || '';
  const todos = await getMatches(dia);
  const competicoes = [...new Set(todos.map((m) => m.competition_code))];
  const jogos = filtro ? todos.filter((m) => m.competition_code === filtro) : todos;
  const nomes = {};
  todos.forEach((m) => { nomes[m.competition_code] = m.competition_name; });
  const grupos = [...new Set(jogos.map((m) => m.competition_code))];
  const href = (d, c) => `/?dia=${d}${c ? '&c=' + c : ''}`;

  return (
    <>
      <h1>{dia === hoje ? 'Jogos de hoje' : 'Jogos'}</h1>
      <p className="dia">{titulo(dia)}</p>

      <div className="chips">
        <Link href={href(addDays(dia, -1), filtro)}>← Dia anterior</Link>
        {dia !== hoje && <Link href={href(hoje, filtro)}>Hoje</Link>}
        <Link href={href(addDays(dia, 1), filtro)}>Dia seguinte →</Link>
      </div>

      {competicoes.length > 1 && (
        <div className="chips">
          <Link href={href(dia, '')} aria-current={!filtro ? 'true' : undefined}>Todos</Link>
          {competicoes.map((c) => (
            <Link key={c} href={href(dia, c)} aria-current={filtro === c ? 'true' : undefined}>
              {nomes[c]}
            </Link>
          ))}
        </div>
      )}

      {jogos.length === 0 && <p className="vazio">Não há jogos neste dia. Experimente outro dia.</p>}

      {grupos.map((g) => (
        <section key={g}>
          <h2>{nomes[g]}</h2>
          {jogos.filter((m) => m.competition_code === g).map((m) => {
            const e = estado(m);
            return (
              <div className="match" key={m.external_id}>
                <div className="st">
                  {e.live ? <span className="live">Ao vivo</span> : e.texto}
                </div>
                <div className="tm">
                  {m.home_team_crest && <img src={m.home_team_crest} alt="" width="28" height="28" loading="lazy" />}
                  {m.home_team_name}
                </div>
                <div className={'res' + (e.res ? '' : ' up')}>
                  {e.res ? `${m.home_score ?? 0} – ${m.away_score ?? 0}` : hora(m.utc_date)}
                </div>
                <div className="tm r">
                  {m.away_team_name}
                  {m.away_team_crest && <img src={m.away_team_crest} alt="" width="28" height="28" loading="lazy" />}
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </>
  );
}
