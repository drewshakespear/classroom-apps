// =====================================================================
//  Classroom Apps settings — shared by every student app and /teacher
// =====================================================================
//  Paste the values from your STUDENT Supabase project:
//    Project Settings → API Keys → Project URL and the "anon public" key.
//
//  ⚠ Use the STUDENT project here — never the personal (Teacher Hub) one.
//  ⚠ Never paste a "service_role" or "secret" key anywhere in this repo.
//  (The anon key is designed to be public. Students can only call the four
//   student functions; they cannot read or change any table.)
// =====================================================================

window.CLASSROOM_CONFIG = {
  supabaseUrl: "https://txuamesavxdjmuzbvmfr.supabase.co",
  supabaseAnonKey: "sb_publishable_TfKexYe33VIkpc9EGgbMTQ_UGLxFI9V",
};

// The student apps that exist in this repo. The teacher page uses this list
// for the "App" menu and to build the join link + QR code for students.
window.CLASSROOM_APPS = [
  { slug: "quick-response", name: "Quick Response", path: "/quick-response/",
    description: "Students answer one question; you approve answers to share with the class." },
];
