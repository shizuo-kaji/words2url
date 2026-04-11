"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  ADMIN_COOKIE_NAME,
  getAdminPassword,
  getAdminSessionSecret,
  isAdminPasswordConfigured,
  isSafeAdminDestination
} from "../../lib/admin-auth";
import { createRegistrationKey, updateRegistrationKey } from "../../lib/registration-keys";
import { createWordLink, deleteWordLink, updateWordLink } from "../../lib/word-links";

function buildAdminRedirect(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      search.set(key, value);
    }
  }

  const query = search.toString();
  return query ? `/admin?${query}` : "/admin";
}

function readWordLinkInput(formData: FormData) {
  return {
    word1: String(formData.get("word1") ?? ""),
    word2: String(formData.get("word2") ?? ""),
    word3: String(formData.get("word3") ?? ""),
    targetUrl: String(formData.get("targetUrl") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    isActive: formData.get("isActive") === "on",
    registrationKeyId: String(formData.get("registrationKeyId") ?? ""),
    validFrom: String(formData.get("validFrom") ?? ""),
    validUntil: String(formData.get("validUntil") ?? "")
  };
}

function readRegistrationKeyInput(formData: FormData) {
  return {
    label: String(formData.get("label") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    isActive: formData.get("isActive") === "on"
  };
}

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const nextPath = String(formData.get("next") ?? "/admin");

  if (!isAdminPasswordConfigured()) {
    redirect("/admin");
  }

  if (password !== getAdminPassword()) {
    redirect("/admin/login?error=Password%20does%20not%20match.");
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, getAdminSessionSecret(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });

  redirect(isSafeAdminDestination(nextPath) ? nextPath : "/admin");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/");
}

export async function createWordLinkAction(formData: FormData) {
  try {
    await createWordLink(readWordLinkInput(formData));
    redirect(buildAdminRedirect({ notice: "Created new three-word route." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create record.";
    redirect(buildAdminRedirect({ error: message }));
  }
}

export async function updateWordLinkAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");

  try {
    await updateWordLink(id, readWordLinkInput(formData));
    redirect(buildAdminRedirect({ notice: "Saved changes." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update record.";
    redirect(buildAdminRedirect({ error: message }));
  }
}

export async function deleteWordLinkAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await deleteWordLink(id);
  redirect(buildAdminRedirect({ notice: "Deleted route." }));
}

export async function createRegistrationKeyAction(formData: FormData) {
  try {
    await createRegistrationKey(readRegistrationKeyInput(formData));
    redirect(buildAdminRedirect({ notice: "Created registration key." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create registration key.";
    redirect(buildAdminRedirect({ error: message }));
  }
}

export async function updateRegistrationKeyAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");

  try {
    await updateRegistrationKey(id, readRegistrationKeyInput(formData));
    redirect(buildAdminRedirect({ notice: "Saved registration key." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update registration key.";
    redirect(buildAdminRedirect({ error: message }));
  }
}
