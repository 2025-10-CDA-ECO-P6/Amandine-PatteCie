// Client HTTP vers l'API Patte & Cie.
// Le token est stocké par le backend dans un cookie HTTP-only : on envoie donc les cookies (credentials).
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

export async function apiFetch(path, { method = "GET", body } = {}) {
    const res = await fetch(`${API_URL}${path}`, {
        method,
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        // Le backend renvoie { error } ; les réponses d'auth peuvent renvoyer { message }
        throw new ApiError(data.error || data.message || "Erreur serveur", res.status);
    }

    return data;
}
