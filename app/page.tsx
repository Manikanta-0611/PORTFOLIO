import Landing from '@/scenes/Landing';
import Intro from '@/scenes/Intro';
import Education from '@/scenes/Education';
import BcaLife from '@/scenes/BcaLife';
import Books from '@/scenes/Books';
import Hobbies from '@/scenes/Hobbies';
import Outro from '@/scenes/Outro';
import { getRepos } from '@/lib/github';

export default async function Page() {
  const repos = await getRepos(); // server-side, cached for an hour
  return (
    <main>
      <Landing />
      <Intro />
      <Education />
      <BcaLife repos={repos} />
      <Books />
      <Hobbies />
      <Outro />
    </main>
  );
}
