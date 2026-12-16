"use client";

import { useEffect, useState } from 'react';
import Header from '@/components/header/Header';
import CardAnimals from '@/components/card-animal/CardAnimals';
import { Search } from 'lucide-react';
import styles from './page.module.css';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { mapAnimal, STAFF_ROLES } from '@/lib/mappers';

// Onglets : libellé affiché -> espèce stockée côté API
const SPECIES_BY_TAB = { Chiens: "Chien", Chats: "Chat" };

export default function Home() {
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("Tous");
    const [animals, setAnimals] = useState([]);
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const tabs = ["Tous", "Chiens", "Chats"];

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const { user: me } = await apiFetch("/auth/me");
                if (!STAFF_ROLES.includes(me.role)) {
                    router.replace("/login");
                    return;
                }
                const list = await apiFetch("/animals");
                if (!cancelled) {
                    setUser(me);
                    setAnimals(list.map(mapAnimal));
                }
            } catch (err) {
                if (cancelled) return;
                if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
                    router.replace("/login");
                } else {
                    setError("Impossible de charger les animaux.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => { cancelled = true; };
    }, [router]);

    const filteredAnimals = animals.filter(animal => {
        const matchesSearch = animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            animal.owner.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === "Tous" || animal.species === SPECIES_BY_TAB[activeTab];
        return matchesSearch && matchesTab;
    });

    const handleAnimalClick = (animal) => {
        router.push(`/animal/${animal.id}`);
    };

    return (
        <div className={styles.pageContainer}>
            <Header title="Liste des animaux de la clinique" />

            <div className={styles.contentPadding}>
                <div className={`${styles.animalsListHeader} animate-fade-in`}>
                    <div className={styles.animalsListTitle}>
                        {user ? `Bonjour, ${user.first_name} !` : "Bonjour !"}
                    </div>
                    <div className={styles.searchContainer}>
                        <Search className={styles.searchIcon} />
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className={styles.animalsListSearch}
                        />
                    </div>
                </div>

                <div className={styles.animalsListTabs}>
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`${styles.animalsListTab} ${activeTab === tab ? styles.active : ''}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className={styles.animalsList}>
                    {loading && <p>Chargement...</p>}
                    {error && <p>{error}</p>}
                    {!loading && !error && filteredAnimals.map((animal) => (
                        <CardAnimals
                            key={animal.id}
                            animal={animal}
                            onClick={() => handleAnimalClick(animal)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
