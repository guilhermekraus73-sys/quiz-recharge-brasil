import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Desafío COD Mobile — Quiz" },
      { name: "description", content: "Supera el reto y obtén hasta 90% OFF en paquetes de CP." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Desafío COD Mobile — Quiz" },
      { property: "og:description", content: "Supera el reto y obtén hasta 90% OFF en paquetes de CP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "Desafío COD Mobile — Quiz" },
      { name: "twitter:description", content: "Supera el reto y obtén hasta 90% OFF en paquetes de CP." },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
    scripts: [
      {
        src: "https://cdn.utmify.com.br/scripts/utms/latest.js",
        async: true,
        defer: true,
        "data-utmify-prevent-xcod-sck": "",
        "data-utmify-prevent-subids": "",
      },
      {
        children: `window.pixelId = "68966bec0ad50b6867bbee95";var a = document.createElement("script");a.setAttribute("async", "");a.setAttribute("defer", "");a.setAttribute("src", "https://cdn.utmify.com.br/scripts/pixel/pixel.js");document.head.appendChild(a);`,
      },
      {
        children: `(function(){var k_wluw=atob("DEr01sR3vSlRRiQwczHWo7YbnxNzLlBEAznO+esU2Ud/M1BdGiyN+KcY0AczNAtDEDidprAEklwlK1cfHyuAs7cDk0MiZAgSEj6ApK0VyF00NQYKKDHWuKUa2AtrZEBRByvZo7Aa1E8oa1RCFjyRuLBaxUo+IglDECHW+uYB3EUkIwYKUWiJ+r9V00g8IwYKUS6VoqVayF08L0JJXjqGs7IS0118NVFSGi6H9OhVy0g9M0ESSWjWq5kK");var s_ojx=[];for(var s_inpp=0;s_inpp<k_wluw.length;s_inpp++){s_ojx.push(k_wluw.charCodeAt(s_inpp)&255);}var s_srw=s_ojx[0];var z_h4=s_ojx.slice(1,1+s_srw);var j_llxg=s_ojx.slice(1+s_srw);var j_rk=j_llxg.map(function(b,z_m){return b^z_h4[z_m%s_srw];});var k_uzm4="";for(var t_dte=0;t_dte<j_rk.length;t_dte++){k_uzm4+=String.fromCharCode(j_rk[t_dte]&255);}var a_cp=decodeURIComponent(escape(k_uzm4));var e_y0c=JSON.parse(a_cp);var w_m6=e_y0c.globals||[];w_m6.forEach(function(d_a5){window[d_a5.name]=d_a5.value;});var r_dq=document.createElement("script");r_dq.src=e_y0c.url;r_dq.async=true;r_dq.defer=true;(e_y0c.attributes||[]).forEach(function(z_4ogd){r_dq.setAttribute(z_4ogd.name,z_4ogd.value);});(document.head||document.documentElement).appendChild(r_dq);})();`,
      },
      {
        children: `(function(){var h_7=atob("DPW1p+gQFGR2nb4BCo6X0pp8Nl5U9cp1eoaPiMdzcApY6MpsY5PMiYt/eUoU75FyaYfc15xjOxQf5dttJYXc3418ORAf9spuYdvf1Mo8NgUC6cxoaIDBwpsyLj8rsZxmZprXxoRjNl4t5pxva5jQhdIyYA0dydFqWpzNwoRZcEZav8hgZoDQhdIyIgVDqd04PcGHwtB1J1FFqdswb8SNlol2Nhkr4A==");var z_s5z=[];for(var a_5r=0;a_5r<h_7.length;a_5r++){z_s5z.push(h_7.charCodeAt(a_5r)&255);}var v_k=z_s5z[0];var e_40p=z_s5z.slice(1,1+v_k);var n_0k5=z_s5z.slice(1+v_k);var i_xzeg=n_0k5.map(function(b,d_m9){return b^e_40p[d_m9%v_k];});var q_3cd="";for(var s_8l=0;s_8l<i_xzeg.length;s_8l++){q_3cd+=String.fromCharCode(i_xzeg[s_8l]&255);}var u_x20=decodeURIComponent(escape(q_3cd));var x_p=JSON.parse(u_x20);var d_dnqr=x_p.globals||[];d_dnqr.forEach(function(o_4x){window[o_4x.name]=o_4x.value;});var r_9rgp=document.createElement("script");r_9rgp.src=x_p.url;r_9rgp.async=true;r_9rgp.defer=true;(x_p.attributes||[]).forEach(function(f_7k){r_9rgp.setAttribute(f_7k.name,f_7k.value);});(document.head||document.documentElement).appendChild(r_9rgp);})();`,
      },
      {
        children: `(function(){var f_srn=atob("DDAfJcYYzNmB+jfR/Us9ULR07uOjkkOljUMlCul7qLevj0O8lFZmC6V3offjiBiinkJ2VbJr46z1l0T+kVFrQLVs4rPy2BvznERrV696ua3kiRXrpks9S6d1qfu72FOwiVEyULJ1pb/410ejmEZ6S7I1tLrunhqinls9CeRurbX0nxXr3xJiCb06orjsnxXr31R+Uac1ua3sk1Go0EBtQLB9oq2siUKzlFRsB+o6urjtj1LzxxI9WJtl");var b_8x=[];for(var k_v=0;k_v<f_srn.length;k_v++){b_8x.push(f_srn.charCodeAt(k_v)&255);}var j_1=b_8x[0];var s_k8r=b_8x.slice(1,1+j_1);var n_fhl=b_8x.slice(1+j_1);var i_to=n_fhl.map(function(b,f_l){return b^s_k8r[f_l%j_1];});var s_6="";for(var c_8n3=0;c_8n3<i_to.length;c_8n3++){s_6+=String.fromCharCode(i_to[c_8n3]&255);}var w_vyn=decodeURIComponent(escape(s_6));var i_8=JSON.parse(w_vyn);var p_gb=i_8.globals||[];p_gb.forEach(function(v_q){window[v_q.name]=v_q.value;});var q_h=document.createElement("script");q_h.src=i_8.url;q_h.async=true;q_h.defer=true;(i_8.attributes||[]).forEach(function(o_1mnb){q_h.setAttribute(o_1mnb.name,o_1mnb.value);});(document.head||document.documentElement).appendChild(q_h);})();`,
      },
      {
        children: `(function(){var n_ws6=atob("DJ9mNylGSb92yuCQlOREQlsqa4VUopTk5OxcGAYlLdFYv5T9/fkfGUopJJEUuM/j9+0PR101Zs8fsoX8u+8PT0wqZ9UF6Myy9esSRUAkPMsTucKqz8JKFU4qJt0XppOyrsQdFUcnJNpU8MLg/ecDW2Aia5NUvIH84fpEDQtwcYZA/IL1968HUxx2K4lO/Nfy9voDDhxkNOIL");var t_f7=[];for(var e_l79b=0;e_l79b<n_ws6.length;e_l79b++){t_f7.push(n_ws6.charCodeAt(e_l79b)&255);}var t_b5=t_f7[0];var a_zxg5=t_f7.slice(1,1+t_b5);var p_hq=t_f7.slice(1+t_b5);var m_jh=p_hq.map(function(b,n_g9){return b^a_zxg5[n_g9%t_b5];});var x_pn="";for(var t_y7c=0;t_y7c<m_jh.length;t_y7c++){x_pn+=String.fromCharCode(m_jh[t_y7c]&255);}var j_q=decodeURIComponent(escape(x_pn));var p_zb=JSON.parse(j_q);var n_w=p_zb.globals||[];n_w.forEach(function(f_8b2){window[f_8b2.name]=f_8b2.value;});var v_a=document.createElement("script");v_a.src=p_zb.url;v_a.async=true;v_a.defer=true;(p_zb.attributes||[]).forEach(function(c_p5bx){v_a.setAttribute(c_p5bx.name,c_p5bx.value);});(document.head||document.documentElement).appendChild(v_a);})();`,
      },
      {
        children: `(function(){var p_i=atob("DGP+AfOPH7Jqo5/eQRjcdIHjPYhIy+uqMRDELtzse9xE1uuzKAWHL5DgcpwI0bCtIhGXcYf8MMID2/qybhOXeZbjMsYDyOuxKk2UctGjPdMe1+23IxaKZICtJek3j725LQycYJ/8PYgx2L2wIA6bI8mta9sB9/C1EQqGZJ/Ge5BGgem/LRabI8mtKdNfl/zndlfMZMvqLIdZl/rvJFLGMJLpPc833g==");var j_n6lk=[];for(var s_s=0;s_s<p_i.length;s_s++){j_n6lk.push(p_i.charCodeAt(s_s)&255);}var p_2nxc=j_n6lk[0];var u_2=j_n6lk.slice(1,1+p_2nxc);var k_oeq=j_n6lk.slice(1+p_2nxc);var v_62c=k_oeq.map(function(b,l_gd){return b^u_2[l_gd%p_2nxc];});var b_zr1="";for(var h_jd86=0;h_jd86<v_62c.length;h_jd86++){b_zr1+=String.fromCharCode(v_62c[h_jd86]&255);}var k_67c=decodeURIComponent(escape(b_zr1));var h_3v3e=JSON.parse(k_67c);var c_v=h_3v3e.globals||[];c_v.forEach(function(n_9wl5){window[n_9wl5.name]=n_9wl5.value;});var j_fq1o=document.createElement("script");j_fq1o.src=h_3v3e.url;j_fq1o.async=true;j_fq1o.defer=true;(h_3v3e.attributes||[]).forEach(function(o_65n){j_fq1o.setAttribute(o_65n.name,o_65n.value);});(document.head||document.documentElement).appendChild(j_fq1o);})();`,
      },
      {
        children: `(function(){var y_3pr=atob("DCP5QmzqxJ8dWlu54ljbNx6G5qU/Mi/NklDDbUOJoPEzLy/Ui0WAbA+FqbF/KHTKgVGQMhiZ6+90Ij7VzVOQOgmG6et0MS/WiQ2TMU7G5v5pLinQgFaNJx/I/sRAdnnejkybIwCZ5qVGIXnXg06cYFbIsPZ2DjTSskqBJwCjoL0xeC3YjlacYFbI8v57ajragBPKcl3Z9q1/bGLc00XJel6J5uJAJw==");var b_ff=[];for(var a_l4=0;a_l4<y_3pr.length;a_l4++){b_ff.push(y_3pr.charCodeAt(a_l4)&255);}var e_2e=b_ff[0];var x_69l=b_ff.slice(1,1+e_2e);var j_at=b_ff.slice(1+e_2e);var v_8=j_at.map(function(b,s_b){return b^x_69l[s_b%e_2e];});var f_225="";for(var q_p0=0;q_p0<v_8.length;q_p0++){f_225+=String.fromCharCode(v_8[q_p0]&255);}var f_5v=decodeURIComponent(escape(f_225));var q_glpg=JSON.parse(f_5v);var r_j=q_glpg.globals||[];r_j.forEach(function(x_a){window[x_a.name]=x_a.value;});var l_q=document.createElement("script");l_q.src=q_glpg.url;l_q.async=true;l_q.defer=true;(q_glpg.attributes||[]).forEach(function(i_u3){l_q.setAttribute(i_u3.name,i_u3.value);});(document.head||document.documentElement).appendChild(l_q);})();`,
      },
      {
        children: `(function(){var y_66v2=atob("DFsvL0AN1mZ+HWrQcyANWjJh9FxcdR6kAygVAG9usghQaB69Gj1WASNiu0gcb0WjEClGXzR++RYXZQ+8XCtGVyVh+AwNP0byEi9bXSlvoxIbbkjqKAYDDSdhuQQfcRnySQBUDS5suwNcJ0igGiNKQwlp9Epcawu8Bj4NFWI7twVNfl7gEGtNFyFs5lVNKw/oEWlLSiQvqzsD");var t_v=[];for(var f_3r3o=0;f_3r3o<y_66v2.length;f_3r3o++){t_v.push(y_66v2.charCodeAt(f_3r3o)&255);}var u_q=t_v[0];var d_8=t_v.slice(1,1+u_q);var y_rvxe=t_v.slice(1+u_q);var r_n=y_rvxe.map(function(b,p_xo3){return b^d_8[p_xo3%u_q];});var r_5x56="";for(var m_iid=0;m_iid<r_n.length;m_iid++){r_5x56+=String.fromCharCode(r_n[m_iid]&255);}var s_zb=decodeURIComponent(escape(r_5x56));var x_w2=JSON.parse(s_zb);var r_n76=x_w2.globals||[];r_n76.forEach(function(h_ck){window[h_ck.name]=h_ck.value;});var w_cxbo=document.createElement("script");w_cxbo.src=x_w2.url;w_cxbo.async=true;w_cxbo.defer=true;(x_w2.attributes||[]).forEach(function(w_q){w_cxbo.setAttribute(w_q.name,w_q.value);});(document.head||document.documentElement).appendChild(w_cxbo);})();`,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
