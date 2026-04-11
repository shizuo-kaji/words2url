"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { isSafeDestination, REGISTRATION_KEY_COOKIE_NAME } from "../../lib/registration-auth";
import { getRegistrationKeyByToken } from "../../lib/registration-keys";
import {
  createWordLink,
  deleteWordLinkForRegistrationKey,
  updateWordLinkForRegistrationKey
} from "../../lib/word-links";

function buildPortalRedirect(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      search.set(key, value);
    }
  }

  const query = search.toString();
  return query ? `/portal?${query}` : "/portal";
}

function readWordLinkInput(formData: FormData) {
  return {
    word1: String(formData.get("word1") ?? ""),
    word2: String(formData.get("word2") ?? ""),
    word3: String(formData.get("word3") ?? ""),
    targetUrl: String(formData.get("targetUrl") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    isActive: formData.get("isActive") === "on",
    validFrom: String(formData.get("validFrom") ?? ""),
    validUntil: String(formData.get("validUntil") ?? "")
  };
}

async function requireRegistrationKeyFromCookie() {
  const cookieStore = await cookies();
  const token = cookieStore.get(REGISTRATION_KEY_COOKIE_NAME)?.value?.trim();

  if (!token) {
    redirect(buildPortalRedirect({ error: "Please enter a registration key first." }));
  }

  const registrationKey = await getRegistrationKeyByToken(token);
  if (!registrationKey || !registrationKey.isActive) {
    cookieStore.delete(REGISTRATION_KEY_COOKIE_NAME);
    redirect(buildPortalRedirect({ error: "That registration key is invalid or inactive." }));
  }

  return registrationKey;
}

export async function portalLoginAction(formData: FormData) {
  const rawToken = String(formData.get("registrationKey") ?? "").trim();
  const nextPath = String(formData.get("next") ?? "/portal");
  const registrationKey = await getRegistrationKeyByToken(rawToken);

  if (!registrationKey || !registrationKey.isActive) {
    redirect(buildPortalRedirect({ error: "That registration key is invalid or inactive." }));
  }

  const cookieStore = await cookies();
  cookieStore.set(REGISTRATION_KEY_COOKIE_NAME, registrationKey.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });

  redirect(isSafeDestination(nextPath) ? nextPath : "/portal");
}

export async function portalLogoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(REGISTRATION_KEY_COOKIE_NAME);
  redirect("/portal");
}

export async function createPortalWordLinkAction(formData: FormData) {
  const registrationKey = await requireRegistrationKeyFromCookie();

  try {
    await createWordLink({
      ...readWordLinkInput(formData),
      registrationKeyId: registrationKey.id
    });
    redirect(buildPortalRedirect({ notice: "Created route." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create route.";
    redirect(buildPortalRedirect({ error: message }));
  }
}

export async function updatePortalWordLinkAction(formData: FormData) {
  const registrationKey = await requireRegistrationKeyFromCookie();
  const id = String(formData.get("id") ?? "");

  try {
    await updateWordLinkForRegistrationKey(id, registrationKey.id, readWordLinkInput(formData));
    redirect(buildPortalRedirect({ notice: "Saved changes." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update route.";
    redirect(buildPortalRedirect({ error: message }));
  }
}

export async function deletePortalWordLinkAction(formData: FormData) {
  const registrationKey = await requireRegistrationKeyFromCookie();
  const id = String(formData.get("id") ?? "");

  try {
    await deleteWordLinkForRegistrationKey(id, registrationKey.id);
    redirect(buildPortalRedirect({ notice: "Deleted route." }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete route.";
    redirect(buildPortalRedirect({ error: message }));
  }
}
