import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PUBBLICHE = ["/webapp/login", "/webapp/auth"];

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const pubblica = PUBBLICHE.some((p) => request.nextUrl.pathname.startsWith(p));
  const vaiAlLogin = () => {
    const to = request.nextUrl.clone();
    to.pathname = "/webapp/login";
    to.search = "";
    return NextResponse.redirect(to);
  };

  // Modalità demo locale: basta il cookie del finto login.
  if (process.env.SGQ_DEMO === "1") {
    if (!pubblica && !request.cookies.get("sgq_demo_user")) return vaiAlLogin();
    return NextResponse.next();
  }
  // Supabase non configurato: le pagine mostrano le istruzioni.
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Rinnova la sessione prima del rendering.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && !pubblica) {
    const redirect = vaiAlLogin();
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/webapp/:path*"],
};
