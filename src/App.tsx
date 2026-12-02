import { Nav, Footer } from "./components/chrome";
import { Home } from "./components/Home";
import { Editor } from "./components/Editor";
import { ToolPage } from "./components/tools";
import { About } from "./components/About";
import { useRoute } from "./lib/hooks";

export default function App() {
  const route = useRoute();
  let page;
  if (route.startsWith("/t/")) page = <Editor id={route.slice(3)} />;
  else if (route.startsWith("/tool/")) page = <ToolPage id={route.slice(6)} />;
  else if (route === "/about") page = <About />;
  else if (route === "/templates") page = <Home scrollTo="templates" />;
  else if (route === "/tools") page = <Home scrollTo="tools" />;
  else page = <Home />;

  return (
    <div className="min-h-screen bg-[#f6f4ee] font-['Inter',sans-serif] text-[#111] antialiased selection:bg-[#ff4d1c] selection:text-white">
      <Nav current={route} />
      <main>{page}</main>
      <Footer />
    </div>
  );
}
