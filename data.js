// Across WA — location and resource data.
// Every resource was checked against an official source on the date in `checked`.
// If a price is not published by the official source, `cost` says "Call to confirm."

const CHECKED = "2026-12-01";

const LOCATIONS = [
  {
    id: "seattle-childrens",
    mapName: "Seattle Children's Hospital",
    type: "hospital",
    name: "Seattle Children’s Hospital",
    city: "Seattle",
    address: "4800 Sand Point Way NE, Seattle, WA 98105",
    phone: "206-987-2000",
    parking: "Free. Clinic visits use Ocean parking; inpatient visits use the Forest Garage.",
    entrance: "Clinic visits: use the Ocean Entrance. Hospital stays: use the Forest Entrance.",
    link: "https://www.seattlechildrens.org/locations/hospital-campus/",
  },
  {
    id: "mary-bridge",
    mapName: "Mary Bridge Children's Hospital",
    type: "hospital",
    name: "Mary Bridge Children’s Hospital",
    city: "Tacoma",
    address: "305 South L St., Tacoma, WA 98405",
    phone: null,
    parking: "Free parking with no time limit in the P2/Fifth Street garage. A patient and visitor garage is also on campus.",
    link: "https://www.marybridge.org/patients-visitors/map-parking/",
  },
  {
    id: "sacred-heart",
    mapName: "Providence Sacred Heart Children's Hospital",
    type: "hospital",
    name: "Providence Sacred Heart Children’s Hospital",
    city: "Spokane",
    address: "101 W. 8th Ave., Spokane, WA 99204",
    phone: null,
    parking: null,
    link: "https://www.providence.org/locations/wa/sacred-heart-medical-center/patients-and-visitors",
  },
  {
    id: "bellevue",
    mapName: "Seattle Children's Bellevue Clinic and Surgery Center",
    type: "clinic",
    name: "Seattle Children’s Bellevue Clinic and Surgery Center",
    city: "Bellevue",
    address: "1500 116th Ave. NE, Bellevue, WA 98004",
    phone: "425-454-4644",
    parking: "Free in the underground parking garage. Driving WA-520 from Seattle has a toll.",
    link: "https://www.seattlechildrens.org/contact/bellevue/",
  },
  {
    id: "everett",
    mapName: "Seattle Children's North Clinic",
    type: "clinic",
    name: "Seattle Children’s North Clinic in Everett",
    city: "Everett",
    address: "1815 13th St., Everett, WA 98201",
    phone: "425-783-6200",
    parking: "Free in the lot on the west side of the clinic. Don’t use the Providence lot in front.",
    link: "https://www.seattlechildrens.org/contact/everett",
  },
];

// category: "stay" (Finding a place to stay) or "travel" (Getting there)
const RESOURCES = [
  // ───────── Seattle Children's Hospital ─────────
  {
    id: "rmh-seattle",
    address: "5130 40th Ave. NE, Seattle, WA 98105",
    arrival: "Check in only at the time the House’s housing staff schedule with you.",
    locations: ["seattle-childrens"],
    category: "stay",
    name: "Seattle Ronald McDonald House",
    cost: "Free ($0)",
    minimum: "4-night minimum",
    who: "Patient is 21 or younger, receives care at Seattle Children’s or a satellite clinic, lives at least 45 miles from the House, and needs at least 4 nights.",
    how: "Apply online or call within 2 weeks of arrival. A waitlist may apply.",
    phone: "206-838-0610",
    link: "https://rmhcseattle.org/welcomehome/request-housing/apply-to-stay/",
    checked: CHECKED,
  },
  {
    id: "university-inn",
    address: "4140 Roosevelt Way NE, Seattle, WA",
    locations: ["seattle-childrens"],
    category: "stay",
    name: "University Inn – Seattle",
    cost: "Estimated $100–$175 per night. Call to confirm.",
    distance: "2.1 miles from the hospital",
    who: "Open to hotel guests. Families can ask for the Seattle Children’s rate.",
    how: "Call with your dates and ask for the hospital rate.",
    phone: "206-632-5055",
    link: "https://www.seattlechildrens.org/locations/hospital-campus/",
    checked: CHECKED,
  },
  {
    id: "sc-free-ride-seattle",
    locations: ["seattle-childrens"],
    category: "travel",
    name: "Seattle Children’s free ride from the airport, train, ferry or bus station",
    cost: "Free",
    who: "Patients and families arriving through Sea-Tac Airport, the Amtrak station, ferry terminals, Boeing Field, the Greyhound station or the Bolt Bus stop. Wheelchair accessible.",
    how: "Call Guest Services at least 24 hours (one business day) before you need the ride.",
    phone: "206-987-9330",
    link: "https://www.seattlechildrens.org/locations/hospital-campus/",
    checked: CHECKED,
  },
  {
    id: "metro-seattle",
    locations: ["seattle-childrens"],
    category: "travel",
    name: "King County Metro bus (routes 31, 32, 65, 75)",
    cost: "Adults $3.00 per ride. Youth 18 and under ride free.",
    who: "Anyone. Seattle Children’s campus map shows Metro stops for routes 31/32, 65 and 75 around the hospital.",
    how: "Plan your trip online or call Metro. Youth don’t need a card to ride free.",
    phone: "206-553-3000",
    link: "https://kingcounty.gov/en/dept/metro/fares-and-payment/prices",
    checked: CHECKED,
  },

  // ───────── Mary Bridge Children's Hospital (Tacoma) ─────────
  {
    id: "mb-bedside",
    arrival: "Inside Mary Bridge Children’s Hospital, with your child. Use the hospital directions above.",
    locations: ["mary-bridge"],
    category: "stay",
    name: "Stay overnight with your child at Mary Bridge",
    cost: "Free",
    who: "Parents and adult caregivers of a child who is admitted. Up to 2 can stay overnight. Visiting children can’t stay overnight.",
    how: "No request needed. Tell your child’s care team who is staying.",
    phone: null,
    link: "https://www.marybridge.org/patients-visitors/visitor-policies/",
    checked: CHECKED,
  },
  {
    id: "mb-social-work",
    locations: ["mary-bridge"],
    category: "stay",
    name: "Mary Bridge Social Work (help finding a place to stay)",
    cost: "Free",
    who: "Mary Bridge patients and families. Social workers connect families with community agencies and are available 24 hours a day, 7 days a week.",
    how: "Call to request Social Work services and ask for help with lodging.",
    phone: "253-403-1126",
    link: "https://www.marybridge.org/patients-visitors/patient-family-support-services/social-work-services/",
    note: "Mary Bridge does not publish a family lodging list or partner hotels (checked Dec. 1, 2026).",
    checked: CHECKED,
  },
  {
    id: "t-line",
    locations: ["mary-bridge"],
    category: "travel",
    name: "Sound Transit T Line – Tacoma General Station",
    cost: "Adults $2.00. Youth 18 and under ride free.",
    who: "Anyone. The station is accessible.",
    how: "Pay with an ORCA card, a contactless card, or the station ticket machine.",
    phone: "1-888-889-6368",
    link: "https://www.soundtransit.org/ride-with-us/stops-stations/tacoma-general-station",
    checked: CHECKED,
  },
  {
    id: "pierce-transit",
    locations: ["mary-bridge"],
    category: "travel",
    name: "Pierce Transit bus",
    cost: "Youth 18 and under ride free. Adult fare: call to confirm.",
    who: "Anyone. Youth can ride free even without a Youth ORCA card or student ID.",
    how: "Use the Pierce Transit trip planner, or call customer service (press 2, then 1 for trip planning).",
    phone: "253-581-8000",
    link: "https://piercetransit.org/free-youth-pass/",
    checked: CHECKED,
  },

  // ───────── Providence Sacred Heart Children's Hospital (Spokane) ─────────
  {
    id: "rmh-spokane",
    address: "1028 W. 5th Ave., Spokane, WA 99204",
    locations: ["sacred-heart"],
    category: "stay",
    name: "Ronald McDonald House Inland Northwest",
    cost: "Call to confirm.",
    who: "Families who live 40 or more miles outside Spokane. Every guest must pass a registered sex offender search.",
    how: "Fill out the Stay With Us form online or call.",
    phone: "509-624-0500",
    link: "https://ronaldmcdonaldhouseinlandnw.org/stay-with-us/",
    checked: CHECKED,
  },
  {
    id: "rmh-family-room-sacred-heart",
    arrival: "Inside Sacred Heart Children’s Hospital. The room’s location isn’t published, so call 509-624-0500 to ask where to go.",
    locations: ["sacred-heart"],
    category: "stay",
    name: "Ronald McDonald Family Room inside Sacred Heart Children’s Hospital",
    cost: "Call to confirm.",
    who: "Anyone who has a child in the hospital. 4 private overnight rooms, with a kitchenette, laundry and shower.",
    how: "Request a room through the Ronald McDonald House contact form or call.",
    phone: "509-624-0500",
    link: "https://ronaldmcdonaldhouseinlandnw.org/sacred-heart-family-room/",
    checked: CHECKED,
  },
  {
    id: "madison-inn",
    address: "15 W. Rockwood Blvd., Spokane, WA 99204",
    locations: ["sacred-heart"],
    category: "stay",
    name: "The Madison Inn (next to the hospital)",
    cost: "Call to confirm. Ask for the medical stay rate.",
    who: "Open to hotel guests. Providence lists it for families visiting Spokane hospital patients. Free parking and breakfast.",
    how: "Call to book the discounted Spokane medical stay rate.",
    phone: "509-474-4200",
    link: "https://madisoninnspokane.com/medical/",
    checked: CHECKED,
  },
  {
    id: "sta-route-12",
    locations: ["sacred-heart"],
    category: "travel",
    name: "Spokane Transit Route 12 – Southside Medical Shuttle",
    cost: "Youth 18 and under ride free. Adult fare: call to confirm.",
    who: "Anyone. Route 12 runs from STA Plaza (Bay 8) to a Sacred Heart Medical Center stop.",
    how: "Use STA’s trip planner or call (509) 328-RIDE. Youth can just tell the driver their age.",
    phone: "509-328-7433",
    link: "https://www.spokanetransit.com/routes/southside-medical-shuttle/",
    note: "On Dec. 1, 2026, STA listed a construction detour that closed the 8th @ McClellan (Sacred Heart) stop. The alternate stop is 8th & Division. Check STA alerts before you ride.",
    checked: CHECKED,
  },

  // ───────── Seattle Children's Bellevue Clinic and Surgery Center ─────────
  {
    id: "hotel-116",
    address: "625 116th Ave. NE, Bellevue, WA 98004",
    locations: ["bellevue"],
    category: "stay",
    name: "Hotel 116",
    cost: "Estimated $100–$175 per night. Call to confirm.",
    distance: "0.5 miles from the clinic",
    who: "Open to hotel guests. Listed by Seattle Children’s for Bellevue clinic families.",
    how: "Call and tell the hotel your child is a patient at Seattle Children’s. Ask about a medical discount.",
    phone: "425-455-9444",
    link: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe1088.pdf",
    checked: CHECKED,
  },
  {
    id: "hampton-bellevue",
    address: "11405 NE 2nd Place, Bellevue, WA 98004",
    locations: ["bellevue"],
    category: "stay",
    name: "Hampton Inn & Suites Bellevue",
    cost: "Estimated $125 or more per night. Call to confirm.",
    distance: "1.0 mile from the clinic",
    who: "Open to hotel guests. Listed by Seattle Children’s for Bellevue clinic families.",
    how: "Call and tell the hotel your child is a patient at Seattle Children’s. Ask about a medical discount.",
    phone: "425-453-4100",
    link: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe1088.pdf",
    checked: CHECKED,
  },
  {
    id: "sc-free-ride-bellevue",
    locations: ["bellevue"],
    category: "travel",
    name: "Seattle Children’s free ride from the airport, train, ferry or bus station",
    cost: "Free",
    who: "Patients and families going to the Bellevue Clinic and Surgery Center from Sea-Tac Airport, the Amtrak station, ferry terminals, Boeing Field, the Greyhound station or the Bolt Bus stop.",
    how: "Call Guest Services at least 24 hours (one business day) before you need the ride.",
    phone: "206-987-9330",
    link: "https://www.seattlechildrens.org/locations/hospital-campus/",
    checked: CHECKED,
  },
  {
    id: "link-wilburton",
    locations: ["bellevue"],
    category: "travel",
    name: "Sound Transit 2 Line – Wilburton Station",
    cost: "Youth 18 and under ride free. Adult fare: call to confirm.",
    who: "Anyone. The station is at 800 118th Ave NE and is accessible.",
    how: "Plan your walk from the station to 1500 116th Ave NE with the Sound Transit trip planner.",
    phone: "1-888-889-6368",
    link: "https://www.soundtransit.org/ride-with-us/stops-stations/wilburton-station",
    checked: CHECKED,
  },
  {
    id: "metro-bellevue",
    locations: ["bellevue"],
    category: "travel",
    name: "King County Metro bus",
    cost: "Adults $3.00 per ride. Youth 18 and under ride free.",
    who: "Anyone. Seattle Children’s lists King County Metro as the bus service for the Bellevue clinic.",
    how: "Plan your trip online or call Metro.",
    phone: "206-553-3000",
    link: "https://kingcounty.gov/en/dept/metro/fares-and-payment/prices",
    checked: CHECKED,
  },

  // ───────── Seattle Children's North Clinic in Everett ─────────
  {
    id: "courtyard-everett",
    address: "3003 Colby Ave., Everett, WA 98201",
    locations: ["everett"],
    category: "stay",
    name: "Courtyard by Marriott Everett",
    cost: "Call to confirm. Seattle Children’s lists a 15% discount.",
    who: "Open to hotel guests. On Seattle Children’s hotel list for patient families (3003 Colby Ave., Everett).",
    how: "Call and ask for the Seattle Children’s rate.",
    phone: "425-259-2200",
    link: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pi600.pdf",
    checked: CHECKED,
  },
  {
    id: "everett-transit-19",
    locations: ["everett"],
    category: "travel",
    name: "Everett Transit Route 19 (via Colby)",
    cost: "Adults $2.00. Youth 18 and under ride free.",
    who: "Anyone. Route 19 runs between Everett Station and College Station via Colby, near the Providence Colby campus beside the clinic.",
    how: "Check the Route 19 schedule for the stop closest to 1815 13th St., or call Everett Transit.",
    phone: "425-257-7777",
    link: "https://everetttransit.org/443/Route-19",
    checked: CHECKED,
  },

  // ───────── Shared across Seattle Children's locations ─────────
  {
    id: "rmh-seattle-clinic",
    address: "5130 40th Ave. NE, Seattle, WA 98105",
    arrival: "Check in only at the time the House’s housing staff schedule with you.",
    locations: ["bellevue", "everett"],
    category: "stay",
    name: "Seattle Ronald McDonald House (in Seattle)",
    cost: "Free ($0)",
    minimum: "4-night minimum",
    who: "Patients 21 or younger getting care at “one of Seattle Children’s satellite clinics” who live at least 45 miles from the House and need 4+ nights.",
    how: "Call or apply online within 2 weeks of arrival. A waitlist may apply.",
    phone: "206-838-0610",
    link: "https://rmhcseattle.org/welcomehome/request-housing/apply-to-stay/",
    note: "The House is in Seattle, not next to this clinic. Its rules say “satellite clinics” but don’t name this clinic, so call to confirm your visit qualifies.",
    checked: CHECKED,
  },
  {
    id: "sc-guest-services",
    locations: ["seattle-childrens", "bellevue", "everett"],
    category: "stay",
    name: "Seattle Children’s Guest Services (lodging help)",
    cost: "Free",
    who: "Families of Seattle Children’s patients. Guest Services helps with hotels (some with discounts for Seattle Children’s families), the Ronald McDonald House and RV parking.",
    how: "Call Mon–Fri 8 a.m.–6:30 p.m. or Sat noon–6 p.m., or email guest.services@seattlechildrens.org.",
    phone: "206-987-9330",
    link: "https://www.seattlechildrens.org/clinics/guest-services/",
    checked: CHECKED,
  },

  // ───────── Every location ─────────
  {
    id: "apple-health-rides",
    locations: ["seattle-childrens", "mary-bridge", "sacred-heart", "bellevue", "everett"],
    category: "travel",
    countyBased: true,
    name: "Apple Health (Medicaid) rides to medical appointments",
    cost: "Covered for eligible Apple Health members",
    who: "Apple Health members with a current ProviderOne services card, no other way to get to the appointment, and an appointment Apple Health covers. Rides can be bus, taxi, wheelchair van, gas vouchers, ferry or plane tickets, or mileage.",
    how: "Call the transportation broker for your home county 7–14 days before the appointment. Less than 2 business days’ notice may be too late. Have your ProviderOne card, pick-up address, provider name and phone, and appointment time ready. Trips outside your local area need broker approval.",
    phone: null,
    link: "https://www.hca.wa.gov/free-or-low-cost-health-care/i-need-medical-dental-or-vision-care/transportation-services-nonemergency",
    checked: CHECKED,
  },
];

// Apple Health transportation brokers by home county (HCA broker directory, checked 2026-12-01).
const BROKERS = {
  "Special Mobility Services": "1-800-892-4817",
  "People for People": "1-800-233-1624",
  "Paratransit Services": "1-800-756-5438",
  "Community in Motion": "1-800-752-9422 (Option 1)",
  "Northwest Regional Council": "1-800-860-6812",
  "Hopelink (King)": "1-800-923-7433",
  "Hopelink (Snohomish)": "1-855-766-7433",
  "Paratransit Services (Pierce)": "1-800-925-5438",
  "Paratransit Services (South Sound)": "1-800-846-5438",
};
const COUNTY_BROKER = {
  Adams: "Special Mobility Services", Asotin: "Special Mobility Services", Benton: "People for People",
  Chelan: "People for People", Clallam: "Paratransit Services", Clark: "Community in Motion",
  Columbia: "People for People", Cowlitz: "Community in Motion", Douglas: "People for People",
  Ferry: "Special Mobility Services", Franklin: "People for People", Garfield: "Special Mobility Services",
  Grant: "Special Mobility Services", "Grays Harbor": "Paratransit Services (South Sound)",
  Island: "Northwest Regional Council", Jefferson: "Paratransit Services", King: "Hopelink (King)",
  Kitsap: "Paratransit Services", Kittitas: "People for People", Klickitat: "Community in Motion",
  Lewis: "Paratransit Services (South Sound)", Lincoln: "Special Mobility Services",
  "Mason (North)": "Paratransit Services", "Mason (South)": "Paratransit Services (South Sound)",
  Okanogan: "People for People", Pacific: "Paratransit Services (South Sound)",
  "Pend Oreille": "Special Mobility Services", Pierce: "Paratransit Services (Pierce)",
  "San Juan": "Northwest Regional Council", Skagit: "Northwest Regional Council",
  Skamania: "Community in Motion", Snohomish: "Hopelink (Snohomish)", Spokane: "Special Mobility Services",
  Stevens: "Special Mobility Services", Thurston: "Paratransit Services (South Sound)",
  Wahkiakum: "Community in Motion", "Walla Walla": "People for People",
  Whatcom: "Northwest Regional Council", Whitman: "Special Mobility Services", Yakima: "People for People",
};

// ───────── During your visit (checked 2026-12-10) ─────────
// kind: "quiet" (Take a quiet break) or "child" (Something for your child).
// place: "inside" = inside the hospital/clinic, "outside" = you leave the building, "online" = before your visit.
// Only facts the official source states are listed. If the source doesn't say it, the card doesn't either.
const VISIT_CHECKED = "2026-12-10";
RESOURCES.push(
  {
    id: "sc-family-resource-center",
    locations: ["seattle-childrens"],
    category: "visit",
    kind: "quiet",
    place: "inside",
    name: "Family Resource Center",
    cost: "Free",
    offers: "A quiet seating area, a kitchen with free coffee and tea, showers, laundry, toiletries, phone chargers and computers. You can also borrow books here for your child.",
    where: "Inside the hospital: Level 7, River zone, near the Frog elevators. Open 24 hours; staffed Monday–Friday, 9 a.m.–5 p.m.",
    who: "Families and caregivers at the Seattle Children’s hospital campus. (A smaller, unstaffed room on Level 3 is badge-only for caregivers of inpatients.)",
    how: "Walk in, or call the Family Resource Center with questions.",
    phone: "206-987-2201",
    callLabel: "Call the Family Resource Center",
    link: "https://www.seattlechildrens.org/clinics/family-resource-center/",
    checked: VISIT_CHECKED,
  },
  {
    id: "sc-art-music-therapy",
    locations: ["seattle-childrens"],
    category: "visit",
    kind: "child",
    place: "inside",
    name: "Art and music therapy in your child’s room",
    cost: "Free",
    offers: "Art and music therapy on every inpatient unit. Your child doesn’t need to be artistic or musical. Child Life can also help with play, coping and therapy-dog visits.",
    where: "Inside the hospital, on your child’s inpatient unit.",
    who: "Children staying in the hospital (inpatients) at the Seattle campus.",
    how: "Ask your nurse or medical team to put in an order for art therapy or music therapy. For other questions, call Child Life.",
    phone: "206-987-2037",
    callLabel: "Ask Child Life about activities",
    link: "https://www.seattlechildrens.org/clinics/child-life/",
    checked: VISIT_CHECKED,
  },
  {
    id: "mb-child-life",
    locations: ["mary-bridge"],
    category: "visit",
    kind: "child",
    place: "inside",
    name: "Child Life games and activities at the bedside",
    cost: "Free",
    offers: "Child life specialists and volunteers have games and activities that can be brought to your child’s bedside. They also offer play, coping help and pre-surgery tours for children 2 and older.",
    where: "Inside Mary Bridge Children’s Hospital. The hospital has playrooms on every inpatient floor.",
    who: "Children staying in the hospital, plus support for outpatient visits and procedures when you ask ahead.",
    how: "Call Child Life Services to ask for support for your child’s upcoming appointment or stay, or to schedule a pre-surgery tour.",
    phone: "253-403-5315",
    callLabel: "Ask about activities",
    link: "https://www.marybridge.org/patients-visitors/patient-family-support-services/child-life-services/",
    checked: VISIT_CHECKED,
  },
  {
    id: "rmh-family-room-lounge",
    locations: ["sacred-heart"],
    category: "visit",
    kind: "quiet",
    place: "inside",
    name: "Ronald McDonald Family Room",
    cost: "Call to confirm.",
    offers: "A family lounge, a kitchenette stocked with snacks and drinks, a private shower, laundry and a play area for kids.",
    where: "Inside Sacred Heart Children’s Hospital, steps from your child’s bedside. The floor isn’t published, so call to ask where to go.",
    who: "The Ronald McDonald House says it’s open to anyone with a child in the hospital. Providence describes it as for families from out of town, so call to confirm.",
    how: "Call Ronald McDonald House Inland Northwest to ask how to use the room.",
    phone: "509-624-0500",
    callLabel: "Call the House",
    link: "https://ronaldmcdonaldhouseinlandnw.org/sacred-heart-family-room/",
    checked: VISIT_CHECKED,
  },
  {
    id: "providence-faith-healing-garden",
    locations: ["sacred-heart"],
    category: "visit",
    kind: "quiet",
    place: "outside",
    name: "Garden and quiet rooms at the Providence Center for Faith and Healing",
    cost: "Free",
    offers: "A garden, a library and quiet rooms for meditation and retreat. The hospital chapel on the main floor is also open to everyone at any time.",
    where: "Leave the building: the Center is next to Sacred Heart Medical Center. Ask staff for directions.",
    who: "Available to all.",
    how: "Ask your nurse or chaplain how to get there. Chaplains are available 24/7 through the hospital operator.",
    phone: "509-474-3131",
    callLabel: "Call the hospital",
    link: "https://www.providence.org/locations/wa/sacred-heart-childrens-hospital/patients-and-visitors",
    checked: VISIT_CHECKED,
  },
  {
    id: "sh-child-life-play",
    locations: ["sacred-heart"],
    category: "visit",
    kind: "child",
    place: "inside",
    name: "Child Life play carts, playrooms and Arts in Healing",
    cost: "Free",
    offers: "Mobile play carts, playrooms on inpatient units and teen lounges. Arts in Healing offers art, music, poetry and journaling. On some units you can borrow DVDs.",
    where: "Inside the hospital, on your child’s unit.",
    who: "Children receiving care at Sacred Heart Children’s Hospital, including the pediatric units, ICU and emergency department.",
    how: "Ask at the nurse’s station on your child’s floor about play activities and borrowing a movie.",
    phone: "509-474-3131",
    callLabel: "Call the hospital",
    link: "https://www.providence.org/locations/wa/sacred-heart-childrens-hospital/patients-and-visitors/child-life-specialists",
    checked: VISIT_CHECKED,
  },
  {
    id: "sc-photo-books-bellevue",
    locations: ["bellevue"],
    category: "visit",
    kind: "child",
    place: "online",
    name: "“What to Expect” photo books for the Bellevue clinic",
    cost: "Free",
    offers: "Short photo stories made by Seattle Children’s child life specialists, showing your child what happens on surgery day and at a blood draw at the Bellevue Clinic and Surgery Center. Many are also in Spanish.",
    where: "Online. Read them together at home before the visit.",
    who: "Any family preparing for a Bellevue visit.",
    how: "Open the photo books page and choose the Bellevue version. Call Child Life with questions.",
    phone: "206-987-2037",
    callLabel: "Call Child Life",
    request: { label: "Open the photo books", href: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/" },
    link: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/",
    checked: VISIT_CHECKED,
  },
  {
    id: "sc-photo-books-everett",
    locations: ["everett"],
    category: "visit",
    kind: "child",
    place: "online",
    name: "“What to Expect” photo books for the North Clinic",
    cost: "Free",
    offers: "Short photo stories made by Seattle Children’s child life specialists, showing your child what happens at a blood draw in the North Clinic lab and at an outpatient EEG at the North Clinic.",
    where: "Online. Read them together at home before the visit.",
    who: "Any family preparing for a North Clinic visit.",
    how: "Open the photo books page and choose the North Clinic version. Call Child Life with questions.",
    phone: "206-987-2037",
    callLabel: "Call Child Life",
    request: { label: "Open the photo books", href: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/" },
    link: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/",
    checked: VISIT_CHECKED,
  }
);

// Specific next-step buttons for existing ride and lodging resources (from each card's verified link/number).
const ACTION_LABELS = {
  "rmh-seattle": { callLabel: "Call housing staff", request: { label: "Request a room", href: "https://rmhcseattle.org/welcomehome/request-housing/apply-to-stay/" } },
  "rmh-seattle-clinic": { callLabel: "Call housing staff", request: { label: "Request a room", href: "https://rmhcseattle.org/welcomehome/request-housing/apply-to-stay/" } },
  "rmh-spokane": { callLabel: "Call the House", request: { label: "Request a room", href: "https://ronaldmcdonaldhouseinlandnw.org/stay-with-us/" } },
  "rmh-family-room-sacred-heart": { callLabel: "Call the House", request: { label: "Request a room", href: "https://ronaldmcdonaldhouseinlandnw.org/need-a-room-contact-form/" } },
  "university-inn": { callLabel: "Call to book" },
  "madison-inn": { callLabel: "Call to book" },
  "hotel-116": { callLabel: "Call to book" },
  "hampton-bellevue": { callLabel: "Call to book" },
  "courtyard-everett": { callLabel: "Call to book" },
  "sc-free-ride-seattle": { callLabel: "Call Guest Services to book" },
  "sc-free-ride-bellevue": { callLabel: "Call Guest Services to book" },
  "sc-guest-services": { callLabel: "Call Guest Services" },
  "mb-social-work": { callLabel: "Call Social Work" },
  "apple-health-rides": { callLabel: "Book a ride" },
  "metro-seattle": { callLabel: "Call Metro" },
  "metro-bellevue": { callLabel: "Call Metro" },
  "t-line": { callLabel: "Call Sound Transit" },
  "link-wilburton": { callLabel: "Call Sound Transit" },
  "pierce-transit": { callLabel: "Call Pierce Transit" },
  "sta-route-12": { callLabel: "Call Spokane Transit" },
  "everett-transit-19": { callLabel: "Call Everett Transit" },
};
for (const [id, extra] of Object.entries(ACTION_LABELS)) {
  const r = RESOURCES.find((x) => x.id === id);
  if (r) Object.assign(r, extra);
}

// "Locations we cover" strip: one short example per location, taken from a real resource above.
const LOCATION_HIGHLIGHTS = {
  "seattle-childrens": { resource: "sc-free-ride-seattle", text: "Free ride from the airport, train, ferry or bus station" },
  "mary-bridge": { resource: "mb-child-life", text: "Child Life can bring games to your child’s bedside" },
  "sacred-heart": { resource: "rmh-family-room-lounge", text: "Ronald McDonald Family Room inside the hospital" },
  "bellevue": { resource: "hotel-116", text: "Hotel 116, half a mile from the clinic" },
  "everett": { resource: "everett-transit-19", text: "Everett Transit Route 19 runs by the Colby campus next to the clinic" },
};

// ───────── Rides by the family's situation (checked 2026-12-10) ─────────
// trip: "to"   = Getting to my appointment (from home or from where you arrive in the city)
//       "near" = Getting around near the hospital or clinic
// covers: the part of the trip the service handles. pickup: where a shuttle picks you up.
// schedules: direct links to the official route-and-schedule pages.
const RIDES_CHECKED = "2026-12-10";
const HCA_BROKER_DIRECTORY = "https://www.hca.wa.gov/free-or-low-cost-health-care/i-need-medical-dental-or-vision-care/transportation-services-nonemergency#transportation-broker-directory";
const METRO_SCHEDULE = (route) => "https://kingcounty.gov/en/dept/metro/routes-and-service/schedules-and-maps/schedule?route=" + route;

RESOURCES.push({
  id: "rmh-shuttle-seattle",
  locations: ["seattle-childrens"],
  category: "travel",
  name: "Ronald McDonald House shuttle",
  cost: "Free",
  who: "Families staying at the Seattle Ronald McDonald House.",
  how: "Call at least one business day before to schedule. Weekdays 8 a.m.–6:30 p.m.: call Guest Services at 206-987-9330. Weeknights 6:30 p.m.–8 a.m., weekends and holidays: call Security at 206-987-2030.",
  phone: "206-987-9330",
  link: "https://www.seattlechildrens.org/locations/hospital-campus/",
  checked: RIDES_CHECKED,
});

const RIDE_DETAILS = {
  "apple-health-rides": {
    trip: "to",
    covers: "Your whole trip: from home to the appointment and back. Rides can be a bus pass, taxi, wheelchair van, gas voucher, ferry or plane ticket, or mileage.",
    eligibility: [
      "Your child has Apple Health (Medicaid) and a current ProviderOne services card.",
      "You have no other way to get to the appointment.",
      "Apple Health covers the appointment.",
    ],
    callLabel: "Call to request a ride",
    checked: RIDES_CHECKED,
  },
  "sc-free-ride-seattle": {
    who: "Seattle Children’s patients and their families. The ride is wheelchair accessible.",
    trip: "to",
    covers: "From where you arrive in Seattle to the hospital and back.",
    pickup: "At the place you arrive: Sea-Tac Airport, the Amtrak train station, a ferry terminal, Boeing Field, the Greyhound bus station or the Bolt Bus stop.",
    how: "Call Guest Services, or email them, at least 24 hours before you need the ride. Tell them where and when you arrive.",
    checked: RIDES_CHECKED,
  },
  "sc-free-ride-bellevue": {
    who: "Seattle Children’s patients and their families. The ride is wheelchair accessible.",
    trip: "to",
    covers: "From where you arrive in Seattle to the Bellevue Clinic and back.",
    pickup: "At the place you arrive: Sea-Tac Airport, the Amtrak train station, a ferry terminal, Boeing Field, the Greyhound bus station or the Bolt Bus stop.",
    how: "Call Guest Services, or email them, at least 24 hours before you need the ride. Tell them where and when you arrive.",
    checked: RIDES_CHECKED,
  },
  "rmh-shuttle-seattle": {
    trip: "near",
    covers: "Between the Seattle Ronald McDonald House and the hospital campus.",
    pickup: "At the Ronald McDonald House or at the hospital campus. Confirm the pickup spot when you call.",
    callLabel: "Call Guest Services to schedule",
  },
  "metro-seattle": {
    trip: "near",
    name: "King County Metro buses to Seattle Children’s",
    covers: "Around Seattle: Metro lists Children’s Hospital as a stop area on Routes 31/32, 45, 65, 67 and 75.",
    who: "Anyone.",
    how: "Open your route’s schedule to find the stop and times, or call Metro. Youth 18 and under ride free without a card.",
    schedules: [
      { label: "31/32", href: METRO_SCHEDULE("031-032") },
      { label: "45", href: METRO_SCHEDULE("045") },
      { label: "65", href: METRO_SCHEDULE("065") },
      { label: "67", href: METRO_SCHEDULE("067") },
      { label: "75", href: METRO_SCHEDULE("075") },
    ],
    checked: RIDES_CHECKED,
  },
  "t-line": {
    trip: "near",
    covers: "Around Tacoma: the T Line streetcar stops at Tacoma General Station, near Mary Bridge.",
    schedules: [{ label: "T Line schedule", href: "https://www.soundtransit.org/ride-with-us/routes-schedules/t-line" }],
    checked: RIDES_CHECKED,
  },
  "pierce-transit": {
    trip: "near",
    covers: "Around Tacoma and Pierce County by bus.",
    how: "We haven’t confirmed which Pierce Transit route stops closest to Mary Bridge. Choose your route from Pierce Transit’s route list, use its trip planner, or call customer service (press 2, then 1 for trip planning).",
    schedules: [{ label: "Pierce Transit routes and schedules", href: "https://www.piercetransit.org/routes/" }],
    checked: RIDES_CHECKED,
  },
  "sta-route-12": {
    who: "Anyone.",
    trip: "near",
    covers: "Downtown Spokane to the hospital: from STA Plaza (Bay 8) to the Sacred Heart Medical Center stop.",
    schedules: [{ label: "Route 12 schedule", href: "https://www.spokanetransit.com/routes/southside-medical-shuttle/" }],
    checked: RIDES_CHECKED,
  },
  "link-wilburton": {
    who: "Anyone. The station is accessible.",
    trip: "near",
    covers: "Light rail to Wilburton Station (800 118th Ave NE), then a walk to the clinic at 1500 116th Ave NE.",
    schedules: [{ label: "2 Line schedule", href: "https://www.soundtransit.org/ride-with-us/routes-schedules/2-line" }],
    checked: RIDES_CHECKED,
  },
  "metro-bellevue": {
    trip: "near",
    covers: "Around Bellevue and King County by bus.",
    how: "We haven’t confirmed which Metro route stops closest to the clinic. Use Metro’s trip planner with the clinic address, or call Metro.",
    schedules: [{ label: "Metro trip planner", href: "https://tripplanner.kingcounty.gov/" }],
    checked: RIDES_CHECKED,
  },
  "everett-transit-19": {
    how: "The weekday schedule lists a Colby Ave & 13th St timepoint (Stop 1145). Check it for times, or call Everett Transit.",
    who: "Anyone.",
    trip: "near",
    covers: "Around Everett: Route 19 runs between Everett Station and College Station via Colby, near the Providence Colby campus beside the clinic.",
    schedules: [{ label: "Route 19 schedule (PDF)", href: "https://everetttransit.org/DocumentCenter/View/3104/2026-03_ET_Route19" }],
    checked: RIDES_CHECKED,
  },

  // Direct links to the official photo books (each PDF opened on 2026-12-10).
  "sc-photo-books-everett": {
    how: "Open the photo book that matches your child’s visit and read it together before you go. Call Child Life with questions.",
    request: null,
    requests: [
      { label: "Blood draw at the North Clinic lab (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe3354.pdf" },
      { label: "Outpatient EEG at the North Clinic (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe3353.pdf" },
    ],
    checkText: "Read the North Clinic photo book with my child before the visit",
  },
  "sc-photo-books-bellevue": {
    how: "Open the photo book that matches your child’s visit and read it together before you go. Call Child Life with questions.",
    request: null,
    requests: [
      { label: "Blood draw at the Bellevue lab (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe1557.pdf" },
      { label: "Surgery day at Bellevue (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe1231.pdf" },
      { label: "More Bellevue photo books", href: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/" },
    ],
    checkText: "Read the Bellevue photo book with my child before the visit",
  },
};
for (const [id, extra] of Object.entries(RIDE_DETAILS)) {
  const r = RESOURCES.find((x) => x.id === id);
  if (r) Object.assign(r, extra);
}

// ───────── Seattle step-by-step flow (checked 2026-12-10) ─────────
// Links that open with Seattle Children's Hospital already filled in as the destination.
const SEATTLE_FLOW = {
  // King County Metro Trip Planner (official): opens with the hospital as the trip's End.
  tripPlanner: "https://tripplanner.kingcounty.gov/#/app/tripplanning/itineraries////47.664233/-122.283425/4800%20SAND%20POINT%20WAY%20NE,%20Seattle///W05///////////ADR//false/B-X-K-F-L-C-T//",
  // Uber's web ride page: opens with "Seattle Childrens Hospital, 4800 NE Sand Point Way" as drop-off.
  uber: "https://m.uber.com/looking?drop%5B0%5D=" + encodeURIComponent(JSON.stringify({
    addressLine1: "Seattle Children's Hospital",
    addressLine2: "4800 Sand Point Way NE, Seattle, WA 98105",
    latitude: 47.6627, longitude: -122.2817,
  })),
  guestServices: { phone: "206-987-9330", email: "guest.services@seattlechildrens.org", hours: "Mon–Fri 8 a.m.–6:30 p.m., Sat noon–6 p.m." },
  childLife: "206-987-2037",
};

Object.assign(RESOURCES.find((r) => r.id === "university-inn"), {
  name: "University Inn",
  cost: "Price varies by date",
  short: "Hotel · 2.1 miles from the hospital · price varies by date",
  who: "Open to hotel guests. It is on Seattle Children’s lodging list; ask for the Seattle Children’s rate.",
  how: "Check rooms on the hotel’s website, or call with your dates and ask for the Seattle Children’s rate.",
  request: { label: "Check rooms", href: "https://www.staypineapple.com/university-inn-seattle-wa" },
  callLabel: "Call the hotel",
  checkText: "Call University Inn to check the price and book a room",
  checked: RIDES_CHECKED,
});
Object.assign(RESOURCES.find((r) => r.id === "rmh-seattle"), {
  short: "Free for eligible families · 4-night minimum · waitlist may apply",
  request: { label: "Request a room", href: "https://rmhcseattle.org/welcomehome/request-housing/apply-to-stay/" },
  checkText: "Request a room at the Ronald McDonald House (apply or call within 2 weeks of arrival)",
});
Object.assign(RESOURCES.find((r) => r.id === "sc-free-ride-seattle"), {
  short: "Free · call at least 24 hours before you need the ride",
  checkText: "Call Guest Services (206-987-9330) at least 24 hours ahead to book the free ride",
});
Object.assign(RESOURCES.find((r) => r.id === "sc-family-resource-center"), {
  short: "Level 7, River zone. Quiet seating, free coffee and tea, showers and laundry. Open 24 hours.",
});
Object.assign(RESOURCES.find((r) => r.id === "sc-art-music-therapy"), {
  short: "For children staying in the hospital. Ask your nurse for an art or music therapy order.",
});

RESOURCES.push({
  id: "sc-photo-books-seattle",
  locations: ["seattle-childrens"],
  category: "visit",
  kind: "ready",
  place: "online",
  name: "“What to Expect” photo books",
  short: "Picture stories from Seattle Children’s that show your child what will happen. Read one together before you go.",
  cost: "Free",
  offers: "Short photo stories made by Seattle Children’s child life specialists, for visits such as a hospital stay, a blood draw or getting an IV.",
  who: "Any family preparing for a Seattle Children’s visit.",
  how: "Open the photo book that matches your child’s visit. Call Child Life with questions.",
  phone: SEATTLE_FLOW.childLife,
  callLabel: "Call Child Life",
  requests: [
    { label: "Hospital stay (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe1908.pdf" },
    { label: "Blood draw (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe1556.pdf" },
    { label: "Getting an IV (PDF)", href: "https://www.seattlechildrens.org/globalassets/documents/for-patients-and-families/pfe/pe2005.pdf" },
    { label: "All photo books", href: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/" },
  ],
  checkText: "Read a “What to Expect” photo book with my child before the visit",
  link: "https://www.seattlechildrens.org/clinics/child-life/what-to-expect-photo-books/",
  checked: RIDES_CHECKED,
});

// ───────── Step-by-step screens for every city (checked 2026-12-10) ─────────
// Facility phone numbers and parking from each hospital's own site.
Object.assign(LOCATIONS.find((l) => l.id === "mary-bridge"), {
  phone: "253-403-1400", // marybridge.org/contact-us
});
Object.assign(LOCATIONS.find((l) => l.id === "sacred-heart"), {
  phone: "509-474-3131", // providence.org Sacred Heart Children's Hospital page
  parking: "Garages at the Children’s Hospital, West Tower and Heart Institute. Free under 30 minutes, $3 for 30–90 minutes, $4 for more than 90 minutes. Valet is $5.",
  entrance: "Check in at the main registration desk in the lobby, just inside the front entrance on Eighth Avenue. Specialty clinics: check in at that office (it may be in the Sacred Heart Doctors Building across the street).",
  link: "https://www.providence.org/locations/wa/sacred-heart-childrens-hospital/patients-and-visitors",
});

// Uber drop-offs use the exact Uber place for each facility, so the price page opens with the right address.
const uberLink = (place) => "https://m.uber.com/looking?drop%5B0%5D=" + encodeURIComponent(JSON.stringify(place));
const KC_PLANNER = (lat, lon, label) => "https://tripplanner.kingcounty.gov/#/app/tripplanning/itineraries////" + lat + "/" + lon + "/" + encodeURIComponent(label) + "///W05///////////ADR//false/B-X-K-F-L-C-T//";

const CITY_FLOW = {
  "seattle-childrens": {
    art: "images/seattle-side.svg",
    planner: { href: SEATTLE_FLOW.tripPlanner, name: "King County Metro’s trip planner" },
    uber: SEATTLE_FLOW.uber,
    arrival: "sc-free-ride-seattle",
    near: ["metro-seattle"],
    stays: [["rmh-seattle", "images/thumb-rmh.svg"], ["university-inn", "images/thumb-hotel.svg"]],
    help: { id: "sc-guest-services", label: "Call Guest Services", text: "Seattle Children’s Guest Services can help with hotels, the Ronald McDonald House and RV parking. Mon–Fri 8 a.m.–6:30 p.m., Sat noon–6 p.m." },
    visit: { ready: [["sc-photo-books-seattle", "images/thumb-books.svg"]], child: [["sc-art-music-therapy", "images/thumb-therapy.svg"]], quiet: [["sc-family-resource-center", "images/thumb-center.svg"]] },
    childNote: "Here for a clinic appointment, not a hospital stay? You can borrow books for your child at the Family Resource Center (Level 7, River zone).",
  },
  "mary-bridge": {
    art: "images/wa-side.svg",
    planner: { href: "https://tripplanner.piercetransit.org/#/app/tripplanning/itineraries////47.259548/-122.454783/305%20S%20L%20ST,%20Tacoma///W05///////////ADR//false/B-X-K-F-L-C-T//", name: "Pierce Transit’s trip planner" },
    uber: uberLink({ addressLine1: "Mary Bridge Children's Hospital", addressLine2: "305 South L St., Tacoma, WA 98405", latitude: 47.259548, longitude: -122.454783 }),
    near: ["t-line", "pierce-transit"],
    stays: [["mb-bedside", "images/thumb-center.svg"]],
    help: { id: "mb-social-work", label: "Call Social Work", text: "Mary Bridge doesn’t publish a hotel list. Its social workers help families find community resources, including a place to stay, 24 hours a day." },
    visit: { ready: [["mb-plan-visit", "images/thumb-books.svg"]], child: [["mb-child-life", "images/thumb-therapy.svg"]] },
  },
  "sacred-heart": {
    art: "images/wa-side.svg",
    planner: { href: "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("Sacred Heart Children's Hospital, 101 W 8th Ave, Spokane, WA 99204") + "&travelmode=transit", name: "Google Maps transit directions (the planner Spokane Transit’s website uses)" },
    uber: uberLink({ addressLine1: "Providence Sacred Heart Medical Center", addressLine2: "101 W 8th Ave, Spokane, WA", id: "704683b1-ff77-3667-bd22-cde3525bb86c", source: "SEARCH", latitude: 47.6481757, longitude: -117.412994, provider: "uber_places" }),
    near: ["sta-route-12"],
    stays: [["rmh-family-room-sacred-heart", "images/thumb-center.svg"], ["rmh-spokane", "images/thumb-rmh.svg"], ["madison-inn", "images/thumb-hotel.svg"]],
    visit: { ready: [["sh-get-ready", "images/thumb-books.svg"]], child: [["sh-child-life-play", "images/thumb-therapy.svg"]], quiet: [["rmh-family-room-lounge", "images/thumb-center.svg"], ["providence-faith-healing-garden", "images/illus-garden.svg"]] },
  },
  bellevue: {
    art: "images/wa-side.svg",
    planner: { href: KC_PLANNER("47.62468", "-122.185669", "1500 116TH AVE NE, Bellevue/Beaux Arts/Clyde Hill/Hunts Point/Yarrow Point"), name: "King County Metro’s trip planner" },
    uber: uberLink({ addressLine1: "Seattle Childrens Bellevue Clinic and Surgery Center", addressLine2: "1500 116th Ave NE, Bellevue, WA", id: "fb67d6af-cff8-3b07-a182-66c7e5cfedcf", source: "SEARCH", latitude: 47.623982, longitude: -122.18473, provider: "uber_places" }),
    arrival: "sc-free-ride-bellevue",
    near: ["link-wilburton", "metro-bellevue"],
    stays: [["hotel-116", "images/thumb-hotel.svg"], ["hampton-bellevue", "images/thumb-hotel.svg"], ["rmh-seattle-clinic", "images/thumb-rmh.svg"]],
    help: { id: "sc-guest-services", label: "Call Guest Services", text: "Seattle Children’s Guest Services helps Bellevue families choose a hotel or find other lodging. Mon–Fri 8 a.m.–6:30 p.m., Sat noon–6 p.m." },
    visit: { ready: [["sc-photo-books-bellevue", "images/thumb-books.svg"]] },
  },
  everett: {
    art: "images/wa-side.svg",
    planner: { href: KC_PLANNER("48.000333", "-122.205099", "1815 13TH ST, Everett"), name: "the regional trip planner Everett Transit links to" },
    uber: uberLink({ addressLine1: "Seattle Children's North Clinic", addressLine2: "1815 13th St., Everett, WA 98201", latitude: 48.0017242, longitude: -122.2039833 }),
    near: ["everett-transit-19"],
    stays: [["courtyard-everett", "images/thumb-hotel.svg"], ["rmh-seattle-clinic", "images/thumb-rmh.svg"]],
    help: { id: "sc-guest-services", label: "Call Guest Services", text: "Seattle Children’s Guest Services can help you choose a hotel or find other lodging. Mon–Fri 8 a.m.–6:30 p.m., Sat noon–6 p.m." },
    visit: { ready: [["sc-photo-books-everett", "images/thumb-books.svg"]] },
  },
};

// Short lines for the step screens, and fixes from the Dec. 10 source check.
const SHORTS = {
  "mb-bedside": "If your child is admitted, 2 parents or adult caregivers can stay overnight",
  "rmh-family-room-sacred-heart": "4 private overnight rooms inside the children’s hospital · call to ask about cost",
  "rmh-spokane": "For families who live 40+ miles outside Spokane · call to ask about cost",
  "madison-inn": "Hotel next to the hospital · ask for the medical stay rate · free parking and breakfast",
  "hotel-116": "Hotel · 0.5 miles from the clinic · Seattle Children’s lists about $100–$175 a night",
  "hampton-bellevue": "Hotel · 1.0 mile from the clinic · Seattle Children’s lists $125 or more a night",
  "courtyard-everett": "Hotel in Everett · Seattle Children’s lists a 15% discount",
  "rmh-seattle-clinic": "Free · in Seattle, not near the clinic · 4-night minimum, 45+ miles from home",
  "mb-child-life": "Games and activities at the bedside, playrooms on the 6th floor, and pre-surgery tours.",
  "sh-child-life-play": "Play carts, playrooms and Arts in Healing (art, music, poetry, journaling).",
  "rmh-family-room-lounge": "Inside the children’s hospital: a family lounge, snacks and drinks, shower and laundry.",
  "providence-faith-healing-garden": "A garden, library and quiet rooms next to the hospital. Open to all.",
  "sc-photo-books-bellevue": "Picture stories that show your child a blood draw or surgery day at the Bellevue clinic.",
  "sc-photo-books-everett": "Picture stories that show your child a blood draw or an EEG at the North Clinic.",
};
for (const [id, s] of Object.entries(SHORTS)) RESOURCES.find((r) => r.id === id).short = s;

Object.assign(RESOURCES.find((r) => r.id === "mb-child-life"), {
  where: "Inside Mary Bridge Children’s Hospital. Piper’s Playhouse and the Teen Room (ages 12+) are on the 6th floor; staff can also bring games to the bedside.",
  callLabel: "Call Child Life",
});
Object.assign(RESOURCES.find((r) => r.id === "sc-free-ride-bellevue"), {
  how: "Call Guest Services, or email them, at least 24 hours before you need the ride.",
  checkText: "Call Guest Services (206-987-9330) at least 24 hours ahead to book the free ride",
});
Object.assign(RESOURCES.find((r) => r.id === "hotel-116"), { cost: "Seattle Children’s lists about $100–$175 a night, which may include a medical discount. Prices vary; call to confirm.", callLabel: "Call the hotel" });
Object.assign(RESOURCES.find((r) => r.id === "hampton-bellevue"), { cost: "Seattle Children’s lists $125 or more a night, which may include a medical discount. Prices vary; call to confirm.", callLabel: "Call the hotel" });
Object.assign(RESOURCES.find((r) => r.id === "courtyard-everett"), { callLabel: "Call the hotel" });
Object.assign(RESOURCES.find((r) => r.id === "madison-inn"), { request: { label: "See the medical stay rate", href: "https://madisoninnspokane.com/medical/" }, callLabel: "Call the hotel" });
Object.assign(RESOURCES.find((r) => r.id === "rmh-spokane"), { request: { label: "Request a room", href: "https://ronaldmcdonaldhouseinlandnw.org/need-a-room-contact-form/" } });
Object.assign(RESOURCES.find((r) => r.id === "rmh-family-room-sacred-heart"), { request: { label: "Request a room", href: "https://ronaldmcdonaldhouseinlandnw.org/need-a-room-contact-form/" } });
Object.assign(RESOURCES.find((r) => r.id === "rmh-seattle-clinic"), { request: { label: "Request a room", href: "https://rmhcseattle.org/welcomehome/request-housing/apply-to-stay/" } });
for (const id of ["sc-photo-books-bellevue", "sc-photo-books-everett"]) RESOURCES.find((r) => r.id === id).kind = "ready";

RESOURCES.push(
  {
    id: "mb-plan-visit",
    locations: ["mary-bridge"],
    category: "visit",
    kind: "ready",
    place: "online",
    name: "Plan your visit to Mary Bridge",
    short: "Tips from Mary Bridge for a clinic visit, surgery or hospital stay, and what to bring.",
    cost: "Free",
    offers: "How to talk with your child about the appointment, what to bring (insurance card, ID, medicine list, a comfort item), pre-registering for surgery, and what to expect at security check-in.",
    who: "Any family coming to Mary Bridge Children’s.",
    how: "Read the page before you go. For a pre-surgery tour (ages 2+), call Child Life.",
    phone: "253-403-5315",
    callLabel: "Call Child Life",
    requests: [{ label: "Plan your visit", href: "https://www.marybridge.org/patients-visitors/plan-your-visit/" }],
    checkText: "Read Mary Bridge’s “Plan your visit” tips and pack what to bring",
    link: "https://www.marybridge.org/patients-visitors/plan-your-visit/",
    checked: RIDES_CHECKED,
  },
  {
    id: "sh-get-ready",
    locations: ["sacred-heart"],
    category: "visit",
    kind: "ready",
    place: "online",
    name: "Where to check in and what to bring",
    short: "Sacred Heart Children’s Hospital’s guide to check-in, specialty clinics and what to bring.",
    cost: "Free",
    offers: "Check in at the main registration desk just inside the Eighth Avenue entrance. Specialty clinic appointments check in at that office. The page also covers what to bring and visiting.",
    who: "Any family coming to Sacred Heart Children’s Hospital.",
    how: "Read the page before you go. Not sure where your child’s doctor is? Call 509-474-3131.",
    phone: "509-474-3131",
    callLabel: "Call the hospital",
    requests: [{ label: "Patients and visitors guide", href: "https://www.providence.org/locations/wa/sacred-heart-childrens-hospital/patients-and-visitors" }],
    checkText: "Check where to check in at Sacred Heart and what to bring",
    link: "https://www.providence.org/locations/wa/sacred-heart-childrens-hospital/patients-and-visitors",
    checked: RIDES_CHECKED,
  }
);

// Checklist lines for places to stay: say what to do next, never imply a room is booked.
const STAY_CHECKS = {
  "mb-bedside": "Tell my child’s care team who is staying overnight (up to 2 adults)",
  "rmh-family-room-sacred-heart": "Request a Family Room through Ronald McDonald House Inland Northwest (509-624-0500)",
  "rmh-spokane": "Request a room at Ronald McDonald House Inland Northwest (509-624-0500)",
  "rmh-seattle-clinic": "Request a room at the Seattle Ronald McDonald House (apply or call within 2 weeks of arrival)",
  "madison-inn": "Call The Madison Inn (509-474-4200) to book the medical stay rate",
  "hotel-116": "Call Hotel 116 (425-455-9444) to check prices and book a room",
  "hampton-bellevue": "Call Hampton Inn & Suites Bellevue (425-453-4100) to check prices and book a room",
  "courtyard-everett": "Call Courtyard Everett (425-259-2200) and ask for the Seattle Children’s rate",
};
for (const [id, t] of Object.entries(STAY_CHECKS)) RESOURCES.find((r) => r.id === id).checkText = t;

// Fare note only where it was checked on the agency's own fares page (King County Metro, Dec. 10).
CITY_FLOW["seattle-childrens"].youthFree = "Youth 18 and under ride Metro buses free.";
CITY_FLOW.bellevue.youthFree = "Youth 18 and under ride Metro buses free.";
