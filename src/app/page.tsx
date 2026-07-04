import { redirect } from "next/navigation";

// Titik masuk publik mengarah ke jalur peserta.
// Admin memakai jalur /admin yang terpisah.
export default function Home() {
  redirect("/tes/login");
}
