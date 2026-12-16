// Transforme les données de l'API (noms de champs du backend) vers la forme attendue par l'interface.

export const STAFF_ROLES = ["veterinaire", "assistant"];

const emojiForSpecies = (species) => {
    if (species === "Chat") return "🐱";
    if (species === "Chien") return "🐶";
    return "🐾";
};

const genderLabel = (sex) => {
    if (sex === "M") return "Mâle";
    if (sex === "F") return "Femelle";
    return sex ?? "";
};

// Chaque traitement de l'API appartient à une visite : on les aplatit pour le carnet de santé
const flattenTreatments = (visits = []) =>
    visits.flatMap((visit) =>
        (visit.treatments ?? []).map((t) => ({
            name: t.name,
            startDate: t.date_start,
            endDate: t.date_end,
            reason: t.reason,
            instructions: t.comments ? [t.comments] : [],
        }))
    );

export function mapAnimal(animal) {
    return {
        id: animal.animal_id,
        name: animal.name,
        species: animal.species,
        breed: animal.race,
        gender: genderLabel(animal.sex),
        birthDate: animal.date_of_birth ?? null,
        color: animal.color ?? null,
        weight: animal.weight_kg != null ? `${animal.weight_kg} kg` : null,
        identification: animal.chip_number != null ? String(animal.chip_number) : null,
        owner: animal.owner ? `${animal.owner.first_name} ${animal.owner.name}` : "",
        image: emojiForSpecies(animal.species),
        nextAppointment: null,
        upcomingAppointments: [],
        treatments: flattenTreatments(animal.visits),
    };
}
