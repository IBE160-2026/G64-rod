// Ren klientlogikk uten DOM, slik at den kan testes med node:test (issue #8).

// Etiketten for et nivå, slått opp i nivålisten fra /api/options.
export function levelLabel(difficulties, level) {
  return difficulties.find((d) => d.level === level)?.label ?? "";
}

// Oppretter quizen og knytter nivåetiketten til nivået serveren returnerte, ikke til
// nivået som er valgt i skjemaet når svaret kommer. Brukeren kan bytte nivå mens
// forespørselen venter (issue #8).
export async function createQuiz(post, body, difficulties) {
  const created = await post(body);
  return { ...created, label: levelLabel(difficulties, created.difficulty) };
}
