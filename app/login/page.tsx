import Login from "./Login";
import { demoEnabled } from "../../lib/auth";
export default function Page() {
  return <Login demo={demoEnabled()} />;
}
