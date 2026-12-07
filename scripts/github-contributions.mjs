/*
 * Baixa o gráfico de contribuições do GitHub (o mesmo do perfil) do ano atual e grava em
 * src/app/data/content/contributions-activity.ts, que o capítulo "Contribuições" desenha como um céu.
 *
 * Uso: `npm run contributions` (lê GITHUB_TOKEN do arquivo .env, que está no .gitignore).
 * O token só existe aqui, na sua máquina: o arquivo gerado guarda apenas usuário, datas e quantidades,
 * e é só ele que vai para o site.
 */
import { writeFileSync } from 'node:fs';

const OUTPUT = 'src/app/data/content/contributions-activity.ts';
const ENDPOINT = 'https://api.github.com/graphql';

/** Nível de brilho de cada dia, como o GitHub calcula (quartis do próprio usuário). */
const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const QUERY = `
  query ($from: DateTime!, $to: DateTime!) {
    viewer {
      login
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }
`;

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error('Falta o GITHUB_TOKEN no arquivo .env (veja o comentário no topo deste script).');
  process.exit(1);
}

const now = new Date();
const year = now.getUTCFullYear();
const today = now.toISOString().slice(0, 10);

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: {
    authorization: `bearer ${token}`,
    'content-type': 'application/json',
    'user-agent': 'portfolio-github-sky',
  },
  body: JSON.stringify({
    query: QUERY,
    variables: { from: `${year}-01-01T00:00:00Z`, to: now.toISOString() },
  }),
});
const json = await response.json();
if (!response.ok || json.errors) {
  console.error('O GitHub recusou o pedido:', JSON.stringify(json.errors ?? json));
  process.exit(1);
}

// Um dia por posição, de 1º de janeiro até hoje.
const { login, contributionsCollection } = json.data.viewer;
const days = contributionsCollection.contributionCalendar.weeks
  .flatMap((week) => week.contributionDays)
  .filter((day) => day.date.startsWith(`${year}-`) && day.date <= today)
  .sort((a, b) => a.date.localeCompare(b.date));

const counts = days.map((day) => day.contributionCount);
const levels = days.map((day) => LEVELS[day.contributionLevel] ?? 0);

writeFileSync(
  OUTPUT,
  `import { ContributionsActivity } from '@domain/entities/contributions';

/*
 * Gerado por \`npm run contributions\` (scripts/github-contributions.mjs). Não edite à mão: rode o comando de novo.
 * Um valor por dia, a partir de 1º de janeiro.
 */
export const CONTRIBUTIONS_ACTIVITY: ContributionsActivity = {
  usuario: '${login}',
  ano: ${year},
  atualizadoEm: '${today}',
  contagens: [${counts.join(', ')}],
  niveis: [${levels.join(', ')}],
};
`,
);

const total = counts.reduce((sum, n) => sum + n, 0);
console.log(`${login}: ${total} contribuições em ${days.length} dias de ${year} → ${OUTPUT}`);
