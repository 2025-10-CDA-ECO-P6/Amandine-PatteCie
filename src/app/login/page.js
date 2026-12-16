"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { STAFF_ROLES } from "@/lib/mappers";
import styles from "./page.module.css";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const { user } = await apiFetch("/auth/login", {
                method: "POST",
                body: { email, password },
            });

            // L'espace est réservé au personnel de la clinique
            if (!STAFF_ROLES.includes(user.role)) {
                await apiFetch("/auth/logout", { method: "POST" });
                setError("Accès réservé au personnel de la clinique.");
                return;
            }

            router.replace("/");
        } catch (err) {
            setError(err instanceof ApiError && err.status === 401
                ? "Identifiants invalides."
                : "Impossible de se connecter au serveur.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <form onSubmit={handleSubmit} className={styles.form}>
                <h1 className={styles.title}>Patte &amp; Cie</h1>
                <p className={styles.subtitle}>Connexion du personnel</p>

                <label className={styles.label}>
                    Email
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={styles.input}
                    />
                </label>

                <label className={styles.label}>
                    Mot de passe
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={styles.input}
                    />
                </label>

                {error && <p className={styles.error}>{error}</p>}

                <button type="submit" disabled={loading} className={styles.button}>
                    {loading ? "Connexion..." : "Se connecter"}
                </button>
            </form>
        </div>
    );
}
