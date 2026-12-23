import { authorized } from "../../lib/auth";
import { redirect } from "next/navigation";
import Desk from "../../components/Desk";
export default async function Home() {
  if (!(await authorized())) redirect("/login");
  return <Desk queue={true} />;
}
