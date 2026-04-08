const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Tableaux de données réalistes
  const vehicles = [
    // Toyota
    {
      marque: 'Toyota', modele: 'Corolla', 
      images: [
        'https://images.unsplash.com/photo-1580273916550-e323be2ae537?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1580274455191-1c62238fa333?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1590079281202-767275553f0d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Hybride', annee: 2020,
      kilometrage: 25000, couleur: 'Blanc', puissance: '122 ch',
      prix: 22000
    },
    {
      marque: 'Toyota', modele: 'RAV4', 
      images: [
        'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1593941707882-a5bba53b0998?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1553440569-bcc63803a83d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Hybride', annee: 2021,
      kilometrage: 15000, couleur: 'Gris', puissance: '218 ch',
      prix: 32000
    },

    // Honda
    {
      marque: 'Honda', modele: 'Civic', 
      images: [
        'https://images.unsplash.com/photo-1550355291-bbee04a92027?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1550353127-b0da3aeaa0ca?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1550354520-86a81c515d44?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Essence', annee: 2019,
      kilometrage: 32000, couleur: 'Rouge', puissance: '130 ch',
      prix: 19500
    },
    {
      marque: 'Honda', modele: 'CR-V', 
      images: [
        'https://images.unsplash.com/photo-1626785774573-4b799315345d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1631729370804-5f729b34c530?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Hybride', annee: 2022,
      kilometrage: 8000, couleur: 'Noir', puissance: '184 ch',
      prix: 35000
    },

    // Volkswagen
    {
      marque: 'Volkswagen', modele: 'Golf', 
      images: [
        'https://images.unsplash.com/photo-1547038577-da80abbc4f19?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Citadine', carburant: 'Diesel', annee: 2018,
      kilometrage: 45000, couleur: 'Bleu', puissance: '115 ch',
      prix: 18000
    },
    {
      marque: 'Volkswagen', modele: 'Tiguan', 
      images: [
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Essence', annee: 2020,
      kilometrage: 28000, couleur: 'Gris', puissance: '150 ch',
      prix: 29000
    },

    // BMW
    {
      marque: 'BMW', modele: 'Série 3', 
      images: [
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Essence', annee: 2021,
      kilometrage: 12000, couleur: 'Noir', puissance: '184 ch',
      prix: 38000
    },
    {
      marque: 'BMW', modele: 'X5', 
      images: [
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Diesel', annee: 2022,
      kilometrage: 5000, couleur: 'Blanc', puissance: '265 ch',
      prix: 65000
    },

    // Renault
    {
      marque: 'Renault', modele: 'Clio', 
      images: [
        'https://images.unsplash.com/photo-1551830820-330a71b99659?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551830821-451709fba5fd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551830822-5462710300b4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Citadine', carburant: 'Essence', annee: 2019,
      kilometrage: 38000, couleur: 'Rouge', puissance: '90 ch',
      prix: 14500
    },
    {
      marque: 'Renault', modele: 'Megane', 
      images: [
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Diesel', annee: 2018,
      kilometrage: 52000, couleur: 'Gris', puissance: '110 ch',
      prix: 16500
    },

    // Peugeot
    {
      marque: 'Peugeot', modele: '208', 
      images: [
        'https://images.unsplash.com/photo-1560920968-5bcef3e8f32a?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1560920969-2f0e24f8f8e3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1560920968-5bcef3e8f32a?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Citadine', carburant: 'Essence', annee: 2020,
      kilometrage: 22000, couleur: 'Bleu', puissance: '75 ch',
      prix: 15500
    },
    {
      marque: 'Peugeot', modele: '3008', 
      images: [
        'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1593941707882-a5bba53b0998?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1553440569-bcc63803a83d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Hybride', annee: 2021,
      kilometrage: 18000, couleur: 'Gris', puissance: '225 ch',
      prix: 32000
    },

    // Audi
    {
      marque: 'Audi', modele: 'A3', 
      images: [
        'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1549927681-0b673b8243ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Essence', annee: 2020,
      kilometrage: 25000, couleur: 'Blanc', puissance: '150 ch',
      prix: 28000
    },
    {
      marque: 'Audi', modele: 'Q5', 
      images: [
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Diesel', annee: 2021,
      kilometrage: 15000, couleur: 'Noir', puissance: '190 ch',
      prix: 42000
    },

    // Tesla
    {
      marque: 'Tesla', modele: 'Model 3', 
      images: [
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Électrique', annee: 2022,
      kilometrage: 10000, couleur: 'Rouge', puissance: '283 ch',
      prix: 48000
    },
    {
      marque: 'Tesla', modele: 'Model Y', 
      images: [
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Électrique', annee: 2022,
      kilometrage: 8000, couleur: 'Blanc', puissance: '384 ch',
      prix: 55000
    },

    // Mercedes
    {
      marque: 'Mercedes', modele: 'Classe A', 
      images: [
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Essence', annee: 2021,
      kilometrage: 15000, couleur: 'Noir', puissance: '163 ch',
      prix: 32000
    },
    {
      marque: 'Mercedes', modele: 'GLC', 
      images: [
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Diesel', annee: 2021,
      kilometrage: 20000, couleur: 'Argent', puissance: '194 ch',
      prix: 45000
    },

    // Nissan
    {
      marque: 'Nissan', modele: 'Qashqai', 
      images: [
        'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1593941707882-a5bba53b0998?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1553440569-bcc63803a83d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Diesel', annee: 2019,
      kilometrage: 42000, couleur: 'Bleu', puissance: '130 ch',
      prix: 22000
    },
    {
      marque: 'Nissan', modele: 'Leaf', 
      images: [
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Citadine', carburant: 'Électrique', annee: 2020,
      kilometrage: 25000, couleur: 'Blanc', puissance: '150 ch',
      prix: 26000
    },

    // Ford
    {
      marque: 'Ford', modele: 'Focus', 
      images: [
        'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1549927681-0b673b8243ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Berline', carburant: 'Essence', annee: 2018,
      kilometrage: 58000, couleur: 'Gris', puissance: '125 ch',
      prix: 16500
    },
    {
      marque: 'Ford', modele: 'Kuga', 
      images: [
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Hybride', annee: 2020,
      kilometrage: 32000, couleur: 'Noir', puissance: '190 ch',
      prix: 28000
    },

    // Citroën
    {
      marque: 'Citroën', modele: 'C3', 
      images: [
        'https://images.unsplash.com/photo-1551830820-330a71b99659?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551830821-451709fba5fd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551830822-5462710300b4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'Citadine', carburant: 'Essence', annee: 2019,
      kilometrage: 35000, couleur: 'Rouge', puissance: '82 ch',
      prix: 13500
    },
    {
      marque: 'Citroën', modele: 'C5 Aircross', 
      images: [
        'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1593941707882-a5bba53b0998?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1553440569-bcc63803a83d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
      ],
      type: 'SUV', carburant: 'Diesel', annee: 2020,
      kilometrage: 28000, couleur: 'Gris', puissance: '130 ch',
      prix: 24000
    }
  ];

  // Ajout de 20 autres véhicules pour atteindre 40 annonces
  for (let i = 0; i < 20; i++) {
    const baseVehicle = vehicles[i % vehicles.length];
    vehicles.push({
      ...baseVehicle,
      annee: baseVehicle.annee + (i % 3),
      prix: baseVehicle.prix - 2000,
      kilometrage: baseVehicle.kilometrage + (i * 1000),
      couleur: ['Blanc', 'Noir', 'Gris', 'Rouge', 'Bleu', 'Vert'][i % 6]
    });
  }

  const villes = ['Paris', 'Lyon', 'Marseille', 'Lille', 'Nantes', 'Toulouse', 'Bordeaux', 'Nice', 'Strasbourg', 'Montpellier'];
  const transmissions = ['Manuelle', 'Automatique'];
  const equipementsList = [
    ['Climatisation', 'GPS', 'Sièges chauffants'],
    ['Climatisation', 'Toit ouvrant', 'Caméra de recul'],
    ['Bluetooth', 'Caméra de recul', 'Régulateur de vitesse'],
    ['GPS', 'Toit ouvrant', 'Apple CarPlay'],
    ['Climatisation', 'Bluetooth', 'Chargeur sans fil'],
    ['Caméra de recul', 'Toit ouvrant', 'Sièges massants'],
    ['Bluetooth', 'GPS', 'Android Auto'],
    ['Climatisation', 'Caméra de recul', 'Ecran tactile'],
    ['GPS', 'Toit ouvrant', 'Rétroviseurs électriques'],
    ['Bluetooth', 'Toit ouvrant', 'Détecteur d\'angle mort']
  ];

  // Création des annonces
  for (const vehicle of vehicles) {
    const ville = villes[Math.floor(Math.random() * villes.length)];
    const transmission = transmissions[Math.floor(Math.random() * transmissions.length)];
    const equipements = equipementsList[Math.floor(Math.random() * equipementsList.length)];

    const consommationMoyenne = (4 + Math.random() * 5).toFixed(1);
    const emissionsCO2 = (80 + Math.random() * 120).toFixed(0);
    const note = (3.5 + Math.random() * 1.5).toFixed(1);
    const nombrelocation = (5 + Math.floor(Math.random() * 50)).toString();
    const mainPhotoIndex = 0;

    const photos = vehicle.images.map((url, index) => ({
      url,
      isMain: index === mainPhotoIndex
    }));

    const disponibilites = [
      { 
        startDate: new Date(2023, Math.floor(Math.random() * 6)), 
        endDate: new Date(2023, Math.floor(Math.random() * 6) + 10)
      },
      { 
        startDate: new Date(2023, 6 + Math.floor(Math.random() * 6)), 
        endDate: new Date(2023, 6 + Math.floor(Math.random() * 6) + 10)
      }
    ];

   const annonce = await prisma.annonce.create({
      data: {
        userId: 1,
        marque: vehicle.marque,
        modele: vehicle.modele,
        annee: vehicle.annee,
        type: vehicle.type,
        carburant: vehicle.carburant,
        transmission,
        kilometrage: vehicle.kilometrage.toString(), // Conversion en string ici
        couleur: vehicle.couleur,
        puissance: vehicle.puissance,
        portes: 5,
        places: 5,
        prix: vehicle.prix,
        description: `Véhicule ${vehicle.marque} ${vehicle.modele} en excellent état. ${vehicle.carburant === 'Électrique' ? 'Silencieux et écologique.' : 'Entretien à jour.'} Kilométrage: ${vehicle.kilometrage} km.`,
        adresse: `${Math.floor(10 + Math.random() * 100)} Rue des Voitures`,
        ville,
        codePostal: `${75000 + Math.floor(Math.random() * 1000)}`,
        quantite: 1,
        consommationMoyenne: parseFloat(consommationMoyenne),
        emissionsCO2: parseInt(emissionsCO2),
    note: note.toString(), // Convertir en string
        nombrelocation,
        photos: {
          create: photos
        },
        disponibilites: {
          create: disponibilites
        },
        equipements: {
          connectOrCreate: equipements.map(nom => ({
            where: { nom },
            create: { nom }
          }))
        }
      }
    });

    console.log(`Annonce créée: ${annonce.marque} ${annonce.modele} (${annonce.annee}) - Prix: ${annonce.prix}€`);
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });