import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookieToSet = { name: string; value: string; options: CookieOptions };

/**
 * Middleware menjaga dua hal:
 * 1. Refresh sesi Supabase pada tiap request.
 * 2. Proteksi rute berbasis peran:
 *    - /admin/**  hanya untuk role 'admin'
 *    - /tes/**    hanya untuk role 'peserta'
 *    Peserta yang mencoba /admin ditolak walau tahu URL-nya.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  const isAdminArea = path.startsWith("/admin") && path !== "/admin/login";
  const isTesArea = path.startsWith("/tes") && path !== "/tes/login";

  // Belum login -> arahkan ke login area terkait
  if (!user && (isAdminArea || isTesArea)) {
    const url = request.nextUrl.clone();
    url.pathname = isAdminArea ? "/admin/login" : "/tes/login";
    return NextResponse.redirect(url);
  }

  // Sudah login -> cek peran
  if (user && (isAdminArea || isTesArea)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, aktif")
      .eq("id", user.id)
      .single();

    const role = profile?.role;
    const aktif = profile?.aktif;

    // Akun nonaktif -> keluar
    if (!aktif) {
      await supabase.auth.signOut();
      const url = request.nextUrl.clone();
      url.pathname = isAdminArea ? "/admin/login" : "/tes/login";
      return NextResponse.redirect(url);
    }

    // Peserta mencoba area admin -> tolak, kembalikan ke landing peserta
    if (isAdminArea && role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/tes";
      return NextResponse.redirect(url);
    }
    // Admin mencoba area tes -> arahkan ke dashboard admin
    if (isTesArea && role !== "peserta") {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/tes/:path*"],
};
