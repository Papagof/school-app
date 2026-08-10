export default function Home() {
  // proxy.ts redirects "/" to /login or the signed-in user's role home before
  // this ever renders; kept only because Next.js requires a root page.
  return null;
}
