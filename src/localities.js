import { services } from './services'

export const nearbyTravelFee = 49

export const cities = {
  Lucknow: {
    'Indira Nagar': ['Gomti Nagar', 'Mahanagar'],
    'Gomti Nagar': ['Indira Nagar'],
    'Mahanagar': ['Indira Nagar', 'Aliganj'],
    'Aliganj': ['Mahanagar'],
    'Alambagh': [],
  },
  Delhi: {
    'Lajpat Nagar': ['Defence Colony'],
    'Defence Colony': ['Lajpat Nagar'],
  },
}

// Step 3's profiles belong to the Lucknow demo catalogue.
const lucknowWorkers = services.flatMap((service) =>
  service.professionals.map((person) => ({
    ...person,
    service: service.name,
    city: 'Lucknow',
    available: true,
  }))
)

const delhiWorkers = [
  {
    name: 'Naveen Arora', service: 'Electrician', experience: 5,
    city: 'Delhi', area: 'Lajpat Nagar', fee: 229, available: true,
  },
  {
    name: 'Priya Das', service: 'House Cleaning', experience: 4,
    city: 'Delhi', area: 'Defence Colony', fee: 199, available: true,
  },
  {
    name: 'Dev Mehta', service: 'Plumber', experience: 6,
    city: 'Delhi', area: 'Lajpat Nagar', fee: 199, available: false,
  },
]


const demoZones = {
  "Lucknow": [
    [
      "Gomti Nagar",
      "Vibhuti Khand",
      "Viram Khand"
    ],
    [
      "Aliganj",
      "Jankipuram",
      "Vikas Nagar"
    ],
    [
      "Alambagh",
      "Krishna Nagar"
    ]
  ],
  "Delhi": [
    [
      "Lajpat Nagar",
      "Defence Colony",
      "South Extension"
    ],
    [
      "Saket",
      "Malviya Nagar"
    ],
    [
      "Rajouri Garden",
      "Tagore Garden"
    ]
  ],
  "Mumbai": [
    [
      "Andheri West",
      "Versova",
      "Oshiwara"
    ],
    [
      "Bandra West",
      "Khar West",
      "Santacruz West"
    ]
  ],
  "Navi Mumbai": [
    [
      "Vashi",
      "Sanpada",
      "Juinagar"
    ],
    [
      "Nerul",
      "Seawoods"
    ]
  ],
  "Thane": [
    [
      "Majiwada",
      "Balkum",
      "Dhokali"
    ],
    [
      "Manpada",
      "Kolshet"
    ]
  ],
  "Pune": [
    [
      "Baner",
      "Balewadi",
      "Aundh"
    ],
    [
      "Kharadi",
      "Chandan Nagar"
    ],
    [
      "Wakad",
      "Tathawade"
    ]
  ],
  "Bengaluru": [
    [
      "Indiranagar",
      "Domlur",
      "Kodihalli"
    ],
    [
      "Koramangala",
      "HSR Layout"
    ],
    [
      "Whitefield",
      "Hoodi",
      "Brookefield"
    ]
  ],
  "Hyderabad": [
    [
      "Madhapur",
      "HITEC City",
      "Kondapur"
    ],
    [
      "Gachibowli",
      "Nanakramguda",
      "Financial District"
    ]
  ],
  "Gurugram": [
    [
      "DLF Phase 1",
      "DLF Phase 2"
    ],
    [
      "Sector 45",
      "Sector 46",
      "Sector 47"
    ]
  ],
  "Noida": [
    [
      "Sector 74",
      "Sector 75",
      "Sector 76"
    ],
    [
      "Sector 50",
      "Sector 51"
    ]
  ],
  "Ghaziabad": [
    [
      "Indirapuram",
      "Vasundhara"
    ],
    [
      "Raj Nagar",
      "Kavi Nagar"
    ]
  ]
}

const additionalWorkers = []
const demoNames = ['Anjali Rao', 'Vivek Shah', 'Farah Ali', 'Rohan Das', 'Asha Patel', 'Kabir Sen']
const originalAreas = new Set(
  Object.entries(cities).flatMap(([city, areas]) =>
    Object.keys(areas).map((area) => city + '/' + area)
  )
)

for (const [city, zones] of Object.entries(demoZones)) {
  cities[city] ??= {}
  let areaIndex = 0

  for (const zone of zones) {
    for (const area of zone) {
      const neighbours = zone.filter((name) => name !== area)
      cities[city][area] = [...new Set([...(cities[city][area] ?? []), ...neighbours])]

      if (originalAreas.has(city + '/' + area)) continue

      const jobs = areaIndex % 2 === 0
        ? ['Electrician', 'House Cleaning', 'Cook']
        : ['Plumber', 'Maid Services', 'AC Repair']

      jobs.forEach((service, index) => {
        additionalWorkers.push({
          name: demoNames[(areaIndex * 3 + index) % demoNames.length],
          city, area, service,
          fee: 149 + index * 30 + areaIndex * 10,
          experience: 3 + index + areaIndex,
          available: true,
        })
      })
      areaIndex++
    }
  }
}

const workers = [...lucknowWorkers, ...delhiWorkers, ...additionalWorkers]

export function getAvailableWorkers(city, area, scope) {
  if (!area) return []

  const allowedAreas = scope === 'local'
    ? [area]
    : cities[city][area]

  return workers.filter((worker) =>
    worker.available &&
    worker.city === city &&
    allowedAreas.includes(worker.area)
  )
}
