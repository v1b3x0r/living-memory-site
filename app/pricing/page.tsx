import { SiteFooter } from "../../components/SiteFooter";
import { Rooftop } from "../../components/rooftop/Rooftop";
import { pageMeta } from "../../lib/page-meta";
import { Pricing } from "./Pricing";
import "../shop.css";
import "./pricing.css";

export const metadata = pageMeta({
  path: "pricing",
  title: "Capsule pricing & lifecycle preview — Living Memory",
  description: "See today's extension rate and try a proposed Capsule lifecycle without making a payment.",
});

export default function Page() {
  return <><Rooftop /><Pricing /><SiteFooter home /></>;
}
