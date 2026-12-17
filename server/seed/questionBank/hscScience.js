// HSC Science group question bank.
// Each question: [stem, [option A, option B, option C, option D], correct option key, explanation]

module.exports = {
    "HSC:physics-1": [
        {
            number: 1,
            name: "Physical World and Measurement",
            questions: [
                ["What is the dimension of force?", ["[MLT⁻¹]", "[MLT⁻²]", "[ML²T⁻²]", "[ML⁻¹T⁻²]"], "B", "Force = mass × acceleration, so its dimension is [M][LT⁻²] = [MLT⁻²]."],
                ["Which of the following is NOT a fundamental SI quantity?", ["Length", "Mass", "Velocity", "Electric current"], "C", "Velocity is derived from length and time, so it is a derived quantity."],
                ["What is the SI unit of luminous intensity?", ["Lumen", "Lux", "Candela", "Watt"], "C", "Luminous intensity is one of the seven base quantities and its SI unit is the candela (cd)."],
                ["10 vernier divisions are equal to 9 main-scale divisions of 1 mm each. What is the vernier constant?", ["0.01 mm", "0.1 mm", "0.9 mm", "1 mm"], "B", "Vernier constant = 1 main-scale division − 1 vernier division = 1 mm − 0.9 mm = 0.1 mm."],
                ["What is the dimension of work?", ["[ML²T⁻³]", "[MLT⁻²]", "[ML²T⁻²]", "[MLT⁻¹]"], "C", "Work = force × distance = [MLT⁻²][L] = [ML²T⁻²]."],
                ["What is the dimension of the gravitational constant G?", ["[M⁻²L³T⁻¹]", "[ML³T⁻²]", "[M⁻¹L²T⁻²]", "[M⁻¹L³T⁻²]"], "D", "G = Fr²/(m₁m₂) = [MLT⁻²][L²]/[M²] = [M⁻¹L³T⁻²]."],
                ["The error in measuring the radius of a sphere is 2%. What is the percentage error in its volume?", ["8%", "6%", "4%", "2%"], "B", "V ∝ r³, so the error in volume = 3 × 2% = 6%."],
                ["A screw gauge has a pitch of 1 mm and 100 divisions on its circular scale. What is its least count?", ["0.001 mm", "0.1 mm", "0.01 mm", "1 mm"], "C", "Least count = pitch ÷ number of circular divisions = 1/100 mm."],
                ["Which instrument is used to measure the radius of curvature of a spherical surface?", ["Hydrometer", "Barometer", "Galvanometer", "Spherometer"], "D", "A spherometer measures the radius of curvature of lenses and mirrors."],
                ["What does a light-year measure?", ["Distance", "Time", "Intensity of light", "Speed"], "A", "A light-year is the distance light travels in one year, about 9.46 × 10¹⁵ m."]
            ]
        },
        {
            number: 2,
            name: "Vectors",
            questions: [
                ["What is the magnitude of the vector A = 3î + 4ĵ?", ["7", "5", "25", "1"], "B", "|A| = √(3² + 4²) = √25 = 5."],
                ["What is the dot product of two perpendicular vectors?", ["Zero", "Maximum", "Equal to the product of their magnitudes", "Negative"], "A", "A · B = |A||B| cos 90° = 0."],
                ["What is the value of î × ĵ?", ["0", "−k̂", "k̂", "1"], "C", "By the right-hand rule for unit vectors, î × ĵ = k̂."],
                ["Two forces of equal magnitude F act at an angle of 120°. What is the magnitude of their resultant?", ["2F", "√3 F", "F", "0"], "C", "R² = F² + F² + 2F² cos 120° = 2F² − F² = F², so R = F."],
                ["What is the magnitude of the cross product of two parallel vectors?", ["Zero", "The product of their magnitudes", "1", "The sum of their magnitudes"], "A", "|A × B| = AB sin 0° = 0."],
                ["If A = 2î + 3ĵ and B = 4î − ĵ, what is A · B?", ["11", "−3", "5", "8"], "C", "A · B = (2)(4) + (3)(−1) = 8 − 3 = 5."],
                ["What is the smallest possible resultant of forces of 5 N and 3 N?", ["0 N", "4 N", "8 N", "2 N"], "D", "The smallest resultant occurs when the forces are opposite: 5 − 3 = 2 N."],
                ["If |A + B| = |A − B| for two non-zero vectors, what is the angle between them?", ["45°", "90°", "0°", "180°"], "B", "Squaring both sides gives A · B = 0, so the vectors are perpendicular."],
                ["What does |A × B| represent geometrically?", ["The area of a parallelogram with sides A and B", "The perimeter of a parallelogram with sides A and B", "The length of the diagonal of a rectangle", "The volume of a cube of side A"], "A", "|A × B| = AB sin θ, which is the area of the parallelogram formed by A and B."],
                ["A force of 10 N acts at 60° to the horizontal. What is its horizontal component?", ["2.5 N", "10 N", "5 N", "8.66 N"], "C", "Horizontal component = 10 cos 60° = 5 N."]
            ]
        },
        {
            number: 4,
            name: "Newtonian Mechanics",
            questions: [
                ["Newton's first law of motion defines which property of matter?", ["Momentum", "Inertia", "Impulse", "Power"], "B", "The first law states that a body keeps its state of rest or uniform motion unless a force acts, which is inertia."],
                ["What is the momentum of a 2 kg body moving at 5 m/s?", ["2.5 kg m s⁻¹", "7 kg m s⁻¹", "3 kg m s⁻¹", "10 kg m s⁻¹"], "D", "p = mv = 2 × 5 = 10 kg m s⁻¹."],
                ["Impulse is equal to the change in which quantity?", ["Momentum", "Velocity", "Kinetic energy", "Acceleration"], "A", "Impulse = F × t = change in linear momentum."],
                ["The motion of a rocket is based on which principle?", ["Conservation of energy", "Newton's first law", "Conservation of linear momentum", "Law of gravitation"], "C", "Exhaust gases are pushed backward and the rocket gains equal and opposite momentum."],
                ["A net force of 20 N acts on a 10 kg body. What is its acceleration?", ["10 m s⁻²", "200 m s⁻²", "2 m s⁻²", "0.5 m s⁻²"], "C", "a = F/m = 20/10 = 2 m s⁻²."],
                ["A 5 kg gun fires a 0.01 kg bullet at 500 m/s. What is the recoil speed of the gun?", ["5 m/s", "10 m/s", "1 m/s", "0.1 m/s"], "C", "By conservation of momentum, 5v = 0.01 × 500, so v = 1 m/s."],
                ["A 2 kg body moves at 4 m/s in a circle of radius 2 m. What is the centripetal force?", ["4 N", "8 N", "32 N", "16 N"], "D", "F = mv²/r = 2 × 16/2 = 16 N."],
                ["What is the moment of inertia of a thin ring of mass M and radius R about its central axis?", ["MR²", "½MR²", "⅖MR²", "2MR²"], "A", "All the mass of the ring is at distance R from the axis, so I = MR²."],
                ["Which quantity produces angular acceleration in a body?", ["Torque", "Power", "Impulse", "Momentum"], "A", "Torque is the rotational equivalent of force: τ = Iα."],
                ["What is the SI unit of angular momentum?", ["kg m s⁻¹", "kg m² s⁻¹", "N m", "kg m² s⁻²"], "B", "L = Iω, so its unit is kg m² × s⁻¹."]
            ]
        }
    ],

    "HSC:physics-2": [
        {
            number: 1,
            name: "Thermodynamics",
            questions: [
                ["The first law of thermodynamics is a statement of the conservation of what?", ["Mass", "Energy", "Momentum", "Charge"], "B", "ΔQ = ΔU + ΔW expresses conservation of energy for heat and work."],
                ["Which quantity remains constant in an isothermal process?", ["Temperature", "Pressure", "Volume", "Heat"], "A", "Iso-thermal means 'same temperature'."],
                ["What is the efficiency of a Carnot engine working between 500 K and 300 K?", ["60%", "50%", "40%", "25%"], "C", "η = 1 − T₂/T₁ = 1 − 300/500 = 0.4 = 40%."],
                ["How much heat is exchanged with the surroundings in an adiabatic process?", ["Maximum", "Equal to the work done", "Equal to the internal energy", "Zero"], "D", "In an adiabatic process no heat enters or leaves the system (ΔQ = 0)."],
                ["A system absorbs 200 J of heat and does 80 J of work. What is the change in its internal energy?", ["80 J", "280 J", "200 J", "120 J"], "D", "ΔU = ΔQ − ΔW = 200 − 80 = 120 J."],
                ["How much work is done by a gas in an isochoric (constant volume) process?", ["nRT", "PΔV", "Zero", "Equal to its internal energy"], "C", "There is no change of volume, so W = PΔV = 0."],
                ["For one mole of an ideal gas, Cₚ − Cᵥ is equal to what?", ["R", "0", "R/2", "2R"], "A", "This is Mayer's relation: Cₚ − Cᵥ = R."],
                ["What happens to entropy in a reversible adiabatic process?", ["It increases", "It decreases to zero", "It becomes infinite", "It remains constant"], "D", "dS = dQ/T, and dQ = 0 in an adiabatic process."],
                ["What is the temperature of the triple point of water?", ["100 K", "273.16 K", "0 K", "373.15 K"], "B", "Ice, water and water vapour exist together in equilibrium at 273.16 K."],
                ["Which law says that no heat engine can convert all the heat it absorbs into work?", ["The first law of thermodynamics", "The zeroth law of thermodynamics", "The second law of thermodynamics", "Boyle's law"], "C", "The Kelvin–Planck form of the second law says a 100% efficient engine is impossible."]
            ]
        },
        {
            number: 2,
            name: "Static Electricity",
            questions: [
                ["What is the SI unit of electric charge?", ["Coulomb", "Ampere", "Volt", "Farad"], "A", "Charge is measured in coulombs (C); 1 C = 1 A × 1 s."],
                ["What is the approximate value of the Coulomb constant 1/(4πε₀)?", ["6.67 × 10⁻¹¹ N m² C⁻²", "9 × 10⁹ N m² C⁻²", "8.85 × 10⁻¹² N m² C⁻²", "3 × 10⁸ N m² C⁻²"], "B", "1/(4πε₀) ≈ 9 × 10⁹ N m² C⁻²."],
                ["What is the electric field inside a charged hollow conducting sphere?", ["Maximum", "Infinite", "Zero", "Equal to the field on the surface"], "C", "Charge stays on the outer surface, so the field inside a conductor is zero."],
                ["What is the SI unit of capacitance?", ["Henry", "Ohm", "Tesla", "Farad"], "D", "Capacitance C = Q/V and is measured in farads (F)."],
                ["If the distance between two point charges is doubled, the force between them becomes ___.", ["one-fourth", "four times", "one-half", "double"], "A", "F ∝ 1/r², so doubling r makes the force 1/4."],
                ["What is the equivalent capacitance of 6 μF and 3 μF capacitors connected in series?", ["18 μF", "2 μF", "9 μF", "4.5 μF"], "B", "C = (6 × 3)/(6 + 3) = 2 μF."],
                ["What is the energy stored in a capacitor of capacitance C charged to a potential V?", ["CV", "CV²", "½CV²", "½C²V"], "C", "The work done in charging a capacitor is ½CV²."],
                ["What is the magnitude of the charge of an electron?", ["9.1 × 10⁻³¹ C", "6.63 × 10⁻³⁴ C", "1.67 × 10⁻²⁷ C", "1.6 × 10⁻¹⁹ C"], "D", "The elementary charge is about 1.6 × 10⁻¹⁹ C."],
                ["What is the electric potential at the midpoint between charges +q and −q?", ["Zero", "kq/r", "Infinite", "2kq/r"], "A", "The potentials of the two charges are equal and opposite, so they cancel."],
                ["Which is a unit of electric field intensity?", ["J C⁻¹", "N C⁻¹", "C N⁻¹", "N C"], "B", "E = F/q, so its unit is N C⁻¹, which is the same as V m⁻¹."]
            ]
        },
        {
            number: 3,
            name: "Current Electricity",
            questions: [
                ["A current of 3 A flows when 12 V is applied across a wire. What is its resistance?", ["36 Ω", "4 Ω", "0.25 Ω", "15 Ω"], "B", "R = V / I = 12 / 3 = 4 Ω."],
                ["Kirchhoff's current law is based on the conservation of what?", ["Charge", "Energy", "Momentum", "Mass"], "A", "The total current entering a junction equals the total leaving it, so charge is conserved."],
                ["What is the SI unit of resistivity?", ["Ω", "Ω m⁻¹", "Ω m", "Siemens"], "C", "ρ = RA/L, so its unit is Ω × m² / m = Ω m."],
                ["What is the equivalent resistance of two 6 Ω resistors connected in parallel?", ["12 Ω", "6 Ω", "36 Ω", "3 Ω"], "D", "1/R = 1/6 + 1/6 = 1/3, so R = 3 Ω."],
                ["What is the resistance of a 220 V, 100 W bulb when it is working?", ["48.4 Ω", "2.2 Ω", "22,000 Ω", "484 Ω"], "D", "R = V²/P = 220²/100 = 484 Ω."],
                ["What is the equivalent resistance of 2 Ω, 3 Ω and 5 Ω resistors in series?", ["0.97 Ω", "10 Ω", "6 Ω", "30 Ω"], "B", "In series, R = 2 + 3 + 5 = 10 Ω."],
                ["A cell of e.m.f. 12 V and internal resistance 1 Ω is connected to a 5 Ω resistor. What current flows?", ["0.5 A", "12 A", "2 A", "2.4 A"], "C", "I = E/(R + r) = 12/(5 + 1) = 2 A."],
                ["One kilowatt-hour is equal to how many joules?", ["6 × 10⁴ J", "1 × 10³ J", "3.6 × 10⁶ J", "3.6 × 10³ J"], "C", "1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J."],
                ["How is a shunt connected to a galvanometer to turn it into an ammeter?", ["A high resistance in series", "A high resistance in parallel", "A low resistance in series", "A low resistance in parallel"], "D", "The shunt lets most of the current bypass the galvanometer."],
                ["What happens to the resistance of a semiconductor when its temperature rises?", ["It decreases", "It becomes infinite", "It stays the same", "It increases"], "A", "More charge carriers become free at higher temperature, so the resistance falls."]
            ]
        }
    ],

    "HSC:chemistry-1": [
        {
            number: 1,
            name: "Laboratory Safe Use",
            questions: [
                ["Which apparatus is used to transfer a fixed, accurate volume of a liquid?", ["Beaker", "Pipette", "Conical flask", "Test tube"], "B", "A volumetric pipette delivers one fixed volume accurately."],
                ["How should a small fire from spilled oil in the laboratory be put out?", ["With water", "With wet paper", "With a CO₂ extinguisher or sand", "By fanning it"], "C", "Water spreads burning oil; CO₂ or sand cuts off the oxygen supply."],
                ["What should be done first if acid spills on the skin?", ["Wash with plenty of running water", "Cover it with a cloth", "Apply oil", "Wait for it to dry"], "A", "Plenty of running water dilutes and removes the acid quickly."],
                ["What does the skull-and-crossbones hazard symbol mean?", ["Flammable", "Corrosive", "Explosive", "Toxic"], "D", "The skull-and-crossbones pictogram warns that a substance is toxic (poisonous)."],
                ["Which apparatus is used in titration to add a measured, variable volume of solution drop by drop?", ["Pipette", "Burette", "Volumetric flask", "Beaker"], "B", "A burette has a stopcock that controls the flow of the solution."],
                ["How should concentrated sulphuric acid be diluted safely?", ["By mixing it with alcohol", "By adding water quickly to acid", "By adding acid slowly to water", "By heating the acid first"], "C", "Adding water to the acid releases heat suddenly and can make it splash."],
                ["Which apparatus is used to keep substances dry?", ["Separating funnel", "Condenser", "Crucible", "Desiccator"], "D", "A desiccator contains a drying agent that absorbs moisture."],
                ["Where should experiments that produce poisonous gases be carried out?", ["In a fume hood", "In a storeroom", "Near a sink", "On an open bench"], "A", "A fume hood draws harmful gases away from the user."],
                ["Which of these laboratory chemicals is highly flammable?", ["Diethyl ether", "Distilled water", "Calcium carbonate", "Sodium chloride"], "A", "Ether has a very low flash point and catches fire easily."],
                ["Which apparatus is used to prepare a solution of exact volume?", ["Watch glass", "Volumetric flask", "Test tube", "Conical flask"], "B", "A volumetric flask has a mark showing one exact volume."]
            ]
        },
        {
            number: 2,
            name: "Qualitative Chemistry",
            questions: [
                ["What is the maximum number of electrons in the third shell (n = 3)?", ["8", "9", "18", "32"], "C", "The maximum number of electrons in a shell is 2n² = 2 × 3² = 18."],
                ["Which subshell has azimuthal quantum number l = 2?", ["s", "p", "d", "f"], "C", "l = 0, 1, 2, 3 correspond to the s, p, d and f subshells."],
                ["What colour does sodium give in a flame test?", ["Golden yellow", "Brick red", "Lilac", "Apple green"], "A", "Sodium ions give a characteristic golden-yellow flame."],
                ["According to the Aufbau principle, which orbital is filled immediately after 4s?", ["4p", "5s", "4d", "3d"], "D", "By the (n + l) rule, 3d (n + l = 5, lower n) fills before 4p."],
                ["How many orbitals are there in a p subshell?", ["7", "3", "1", "5"], "B", "For l = 1, m = −1, 0, +1, giving three orbitals."],
                ["Which principle says that no two electrons in an atom can have the same four quantum numbers?", ["Pauli exclusion principle", "Heisenberg uncertainty principle", "Hund's rule", "Aufbau principle"], "A", "Pauli's principle limits each orbital to two electrons with opposite spins."],
                ["What is the ground-state electron configuration of chromium (Z = 24)?", ["[Ar] 3d⁴ 4s²", "[Ar] 3d⁵ 4s¹", "[Ar] 3d³ 4s² 4p¹", "[Ar] 3d⁶"], "B", "A half-filled 3d subshell gives extra stability."],
                ["What colour does potassium give in a flame test?", ["Violet (lilac)", "Apple green", "Golden yellow", "Brick red"], "A", "Potassium salts give a violet flame."],
                ["What colour does calcium give in a flame test?", ["Violet", "Golden yellow", "Blue", "Brick red"], "D", "Calcium salts give a brick-red flame."],
                ["Which rule says that electrons fill orbitals of equal energy singly before pairing?", ["Pauli exclusion principle", "Fajans' rule", "Hund's rule", "Markovnikov's rule"], "C", "Hund's rule gives the maximum number of unpaired electrons."]
            ]
        },
        {
            number: 3,
            name: "Periodic Properties of Elements and Chemical Bonding",
            questions: [
                ["Which element is the most electronegative?", ["Oxygen", "Fluorine", "Chlorine", "Nitrogen"], "B", "Fluorine has the highest electronegativity (4.0 on the Pauling scale)."],
                ["What type of bond is present in sodium chloride (NaCl)?", ["Ionic", "Covalent", "Metallic", "Hydrogen"], "A", "Na transfers an electron to Cl, forming Na⁺ and Cl⁻ ions held by ionic bonds."],
                ["What is the shape of a methane (CH₄) molecule?", ["Linear", "Trigonal planar", "Tetrahedral", "Bent"], "C", "Carbon is sp³ hybridised, giving a tetrahedral shape with 109.5° bond angles."],
                ["How does ionisation energy generally change from left to right across a period?", ["Decreases", "Remains the same", "Decreases and then increases", "Increases"], "D", "Nuclear charge increases while the atomic radius decreases, so ionisation energy increases."],
                ["What is the shape of an ammonia (NH₃) molecule?", ["Linear", "Trigonal pyramidal", "Trigonal planar", "Tetrahedral"], "B", "Nitrogen has three bond pairs and one lone pair."],
                ["What is the bond angle in a water molecule?", ["109.5°", "120°", "90°", "104.5°"], "D", "Two lone pairs on oxygen push the bonds closer than the tetrahedral angle."],
                ["What is the hybridisation of carbon in ethyne (C₂H₂)?", ["sp", "sp³d", "sp³", "sp²"], "A", "Each carbon forms two sigma bonds, so it is sp hybridised."],
                ["How does atomic radius generally change from left to right across a period?", ["It first doubles and then halves", "It stays the same", "It decreases", "It increases"], "C", "The nuclear charge increases while the number of shells stays the same."],
                ["Why is the boiling point of water much higher than that of H₂S?", ["Ionic bonding in water", "Hydrogen bonding between water molecules", "The larger mass of water molecules", "Metallic bonding in water"], "B", "Hydrogen bonds between water molecules need extra energy to break."],
                ["What is the shape of a boron trifluoride (BF₃) molecule?", ["Octahedral", "Trigonal pyramidal", "Trigonal planar", "Angular"], "C", "Boron has three bond pairs and no lone pair, so the molecule is flat."]
            ]
        }
    ],

    "HSC:chemistry-2": [
        {
            number: 1,
            name: "Environmental Chemistry",
            questions: [
                ["Which is the ideal gas equation?", ["PV = nRT", "PV = RT/n", "P = nRTV", "PV = constant"], "A", "For n moles of an ideal gas, PV = nRT."],
                ["What is the value of the universal gas constant R?", ["0.0821 J mol⁻¹ K⁻¹", "8.314 J mol⁻¹ K⁻¹", "1.987 J mol⁻¹ K⁻¹", "6.022 J mol⁻¹ K⁻¹"], "B", "R = 8.314 J mol⁻¹ K⁻¹ (or 0.0821 L atm mol⁻¹ K⁻¹)."],
                ["Which substances are mainly responsible for depleting the ozone layer?", ["Carbon dioxide", "Methane", "Chlorofluorocarbons (CFCs)", "Nitrogen"], "C", "Chlorine released from CFCs breaks down ozone molecules in the stratosphere."],
                ["What is the pH of pure water at 25 °C?", ["0", "1", "14", "7"], "D", "In pure water [H⁺] = 10⁻⁷ mol L⁻¹, so pH = 7 (neutral)."],
                ["At constant temperature, the volume of a gas is inversely proportional to its pressure. Which law is this?", ["Charles's law", "Boyle's law", "Graham's law", "Avogadro's law"], "B", "Boyle's law: PV = constant at constant temperature."],
                ["What is 27 °C on the Kelvin scale?", ["327 K", "246 K", "273 K", "300 K"], "D", "K = °C + 273 = 27 + 273 = 300."],
                ["What is the pH of 0.01 M HCl?", ["2", "7", "12", "1"], "A", "pH = −log(10⁻²) = 2."],
                ["Which gases are mainly responsible for acid rain?", ["SO₂ and NOₓ", "He and Ne", "CO and CH₄", "O₂ and N₂"], "A", "They form sulphuric and nitric acids with water in the air."],
                ["What is the conjugate base of HCl?", ["OH⁻", "H⁺", "Cl⁻", "H₂Cl⁺"], "C", "An acid becomes its conjugate base by losing a proton."],
                ["Which law states that the total pressure of a mixture of non-reacting gases equals the sum of their partial pressures?", ["Hess's law", "Dalton's law", "Henry's law", "Boyle's law"], "B", "This is Dalton's law of partial pressures."]
            ]
        },
        {
            number: 2,
            name: "Organic Chemistry",
            questions: [
                ["What is the general formula of alkanes?", ["CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙHₙ"], "B", "Alkanes are saturated hydrocarbons with the general formula CₙH₂ₙ₊₂."],
                ["Which functional group is present in alcohols?", ["−OH", "−COOH", "−CHO", "−NH₂"], "A", "Alcohols contain the hydroxyl (−OH) group."],
                ["What is the IUPAC name of CH₃COOH?", ["Methanoic acid", "Propanoic acid", "Ethanoic acid", "Ethanol"], "C", "CH₃COOH has two carbon atoms and a carboxylic acid group: ethanoic acid (acetic acid)."],
                ["What is the molecular formula of benzene?", ["C₆H₁₂", "C₆H₁₄", "C₆H₁₀", "C₆H₆"], "D", "Benzene is the aromatic ring compound C₆H₆."],
                ["What is the general formula of alkenes?", ["CₙH₂ₙ₋₂", "CₙH₂ₙ₊₂", "CₙH₂ₙ₊₁OH", "CₙH₂ₙ"], "D", "Alkenes have one C=C double bond and the formula CₙH₂ₙ."],
                ["What is the functional group of aldehydes?", ["−CHO", "−NH₂", "−COOH", "−OH"], "A", "An aldehyde contains the −CHO group."],
                ["What is the IUPAC name of acetone (CH₃COCH₃)?", ["Propanone", "Ethanol", "Propanoic acid", "Propanal"], "A", "It is a three-carbon ketone."],
                ["Which compound decolourises bromine water?", ["Propane", "Methane", "Ethane", "Ethene"], "D", "The double bond of ethene undergoes addition with bromine."],
                ["What is an aqueous solution of about 40% methanal called?", ["Rectified spirit", "Formalin", "Chloroform", "Vinegar"], "B", "Formalin is used to preserve biological specimens."],
                ["What is formed when a carboxylic acid reacts with an alcohol?", ["Ether", "Ketone", "Ester", "Amine"], "C", "The reaction is called esterification: acid + alcohol ⇌ ester + water."]
            ]
        },
        {
            number: 3,
            name: "Quantitative Chemistry",
            questions: [
                ["How many particles are present in one mole of a substance?", ["6.022 × 10²³", "6.022 × 10²²", "3.011 × 10²³", "1.66 × 10⁻²⁴"], "A", "One mole contains Avogadro's number (6.022 × 10²³) of particles."],
                ["What is the molar mass of H₂SO₄?", ["96 g mol⁻¹", "49 g mol⁻¹", "98 g mol⁻¹", "100 g mol⁻¹"], "C", "2(1) + 32 + 4(16) = 98 g mol⁻¹."],
                ["4 g of NaOH is dissolved to make 1 L of solution. What is its molarity?", ["1 M", "0.1 M", "0.4 M", "4 M"], "B", "Moles = 4 / 40 = 0.1 mol in 1 L, so the solution is 0.1 M."],
                ["What volume does 1 mole of an ideal gas occupy at STP?", ["11.2 L", "24.0 L", "1 L", "22.4 L"], "D", "At STP (273 K, 1 atm) one mole of an ideal gas occupies 22.4 L."],
                ["0.5 mol of solute is dissolved to make 250 mL of solution. What is its molarity?", ["0.5 M", "2 M", "0.125 M", "1 M"], "B", "M = 0.5 mol ÷ 0.25 L = 2 M."],
                ["What is the oxidation number of manganese in KMnO₄?", ["+6", "+4", "+7", "+2"], "C", "+1 + x + 4(−2) = 0, so x = +7."],
                ["What is the oxidation number of chromium in K₂Cr₂O₇?", ["+12", "+7", "+3", "+6"], "D", "2(+1) + 2x + 7(−2) = 0, so x = +6."],
                ["How many moles are there in 9 g of water?", ["0.5", "2", "9", "1"], "A", "n = 9 ÷ 18 = 0.5 mol."],
                ["What is oxidation in terms of electrons?", ["Gain of electrons", "Sharing of electrons", "Gain of neutrons", "Loss of electrons"], "D", "Oxidation is loss of electrons and reduction is gain of electrons."],
                ["What is the mass of 0.5 mol of CaCO₃?", ["25 g", "200 g", "50 g", "100 g"], "C", "The molar mass of CaCO₃ is 100 g mol⁻¹, so 0.5 mol = 50 g."]
            ]
        }
    ],

    "HSC:higher-math-1": [
        {
            number: 1,
            name: "Matrices and Determinants",
            questions: [
                ["What is the value of the determinant |2 3; 1 4|?", ["11", "5", "−5", "8"], "B", "2 × 4 − 3 × 1 = 8 − 3 = 5."],
                ["A is a 2 × 3 matrix and B is a 3 × 4 matrix. What is the order of AB?", ["2 × 4", "3 × 3", "4 × 2", "2 × 3"], "A", "An (m × n)(n × p) product has order m × p, so AB is 2 × 4."],
                ["If a square matrix A is singular, what is |A|?", ["1", "−1", "0", "Undefined"], "C", "A singular matrix has determinant zero and therefore no inverse."],
                ["Which is equal to (AB)ᵀ?", ["AᵀBᵀ", "AB", "BA", "BᵀAᵀ"], "D", "The transpose of a product reverses the order: (AB)ᵀ = BᵀAᵀ."],
                ["What is the determinant of an identity matrix?", ["−1", "1", "0", "Equal to its order"], "B", "The determinant of any identity matrix is 1."],
                ["If A is a 3 × 3 matrix and |A| = 5, what is |2A|?", ["30", "20", "10", "40"], "D", "|kA| = k³|A| for a 3 × 3 matrix, so 8 × 5 = 40."],
                ["For what value of x is the matrix [x 2; 8 4] singular?", ["4", "8", "2", "16"], "A", "4x − 16 = 0, so x = 4."],
                ["If A is a non-singular square matrix, what is A·A⁻¹ equal to?", ["Aᵀ", "A²", "The zero matrix", "The identity matrix"], "D", "A matrix multiplied by its inverse gives the identity matrix."],
                ["The determinant of a matrix is 7. What is it after two of its rows are interchanged?", ["−7", "0", "14", "7"], "A", "Interchanging two rows changes the sign of a determinant."],
                ["If two rows of a determinant are identical, what is its value?", ["2", "−1", "0", "1"], "C", "Interchanging the identical rows gives D = −D, so D = 0."]
            ]
        },
        {
            number: 3,
            name: "Straight Lines",
            questions: [
                ["What is the slope of the line through (1, 2) and (3, 6)?", ["2", "1/2", "4", "3"], "A", "m = (6 − 2)/(3 − 1) = 4/2 = 2."],
                ["Which describes the lines y = 2x + 1 and y = −x/2 + 3?", ["Parallel", "Perpendicular", "Coincident", "Inclined at 45°"], "B", "The product of the slopes is 2 × (−1/2) = −1, so the lines are perpendicular."],
                ["What is the distance between the points (0, 0) and (3, 4)?", ["7", "25", "5", "1"], "C", "d = √(3² + 4²) = √25 = 5."],
                ["What is the x-intercept of the line 2x + 3y = 6?", ["2", "6", "−3", "3"], "D", "Putting y = 0 gives 2x = 6, so x = 3."],
                ["What is the midpoint of the line joining (2, 4) and (6, 8)?", ["(4, 6)", "(3, 5)", "(8, 12)", "(2, 2)"], "A", "Midpoint = ((2 + 6)/2, (4 + 8)/2) = (4, 6)."],
                ["What is the perpendicular distance from the origin to the line 3x + 4y = 10?", ["10/7", "2", "5", "10"], "B", "d = |−10|/√(3² + 4²) = 10/5 = 2."],
                ["What is the equation of the line with slope 3 that passes through (0, 2)?", ["y = −3x + 2", "y = 3x − 2", "y = 2x + 3", "y = 3x + 2"], "D", "Using y = mx + c with m = 3 and c = 2."],
                ["What is the slope of a line parallel to 4x − 2y = 5?", ["4", "−2", "1/2", "2"], "D", "y = 2x − 5/2 has slope 2, and parallel lines have equal slopes."],
                ["What is the area of the triangle with vertices (0, 0), (4, 0) and (0, 3)?", ["12", "6", "5", "7"], "B", "Area = ½ × 4 × 3 = 6 square units."],
                ["What angle does the line y = x make with the positive x-axis?", ["60°", "90°", "45°", "30°"], "C", "tan θ = 1, so θ = 45°."]
            ]
        },
        {
            number: 9,
            name: "Differentiation",
            questions: [
                ["What is d/dx (x³)?", ["3x²", "x²", "3x³", "x⁴/4"], "A", "By the power rule, d/dx (xⁿ) = nxⁿ⁻¹ = 3x²."],
                ["What is d/dx (sin x)?", ["−cos x", "cos x", "−sin x", "tan x"], "B", "The derivative of sin x is cos x."],
                ["What is d/dx (eˣ)?", ["xeˣ⁻¹", "1", "eˣ", "ln x"], "C", "eˣ is its own derivative."],
                ["What is d/dx (ln x), for x > 0?", ["ln x", "x", "eˣ", "1/x"], "D", "The derivative of the natural logarithm is 1/x."],
                ["What is d/dx (cos x)?", ["sin x", "sec x", "−cos x", "−sin x"], "D", "The derivative of cos x is −sin x."],
                ["What is d/dx (tan x)?", ["−cosec² x", "sec x tan x", "cot x", "sec² x"], "D", "Applying the quotient rule to sin x / cos x gives sec² x."],
                ["What is d/dx (x sin x)?", ["cos x", "sin x + x cos x", "x cos x", "sin x − x cos x"], "B", "By the product rule: 1·sin x + x·cos x."],
                ["What is d/dx (2x + 1)³?", ["6(2x + 1)²", "3(2x + 1)²", "2(2x + 1)²", "6(2x + 1)³"], "A", "By the chain rule: 3(2x + 1)² × 2."],
                ["What is the second derivative of x⁴?", ["4x³", "12x³", "12x²", "24x"], "C", "The first derivative is 4x³ and the second is 12x²."],
                ["At what value of x is x² − 4x + 7 minimum?", ["7", "2", "4", "−2"], "B", "2x − 4 = 0 gives x = 2, and the second derivative is positive."]
            ]
        }
    ],

    "HSC:higher-math-2": [
        {
            number: 3,
            name: "Complex Numbers",
            questions: [
                ["What is the value of i²?", ["−1", "1", "i", "0"], "A", "By definition i = √−1, so i² = −1."],
                ["What is the modulus of 3 + 4i?", ["7", "5", "25", "1"], "B", "|3 + 4i| = √(3² + 4²) = 5."],
                ["What is the conjugate of 2 − 5i?", ["−2 + 5i", "−2 − 5i", "2 + 5i", "5 − 2i"], "C", "The conjugate changes the sign of the imaginary part."],
                ["What is the value of i⁴?", ["i", "−1", "−i", "1"], "D", "i⁴ = (i²)² = (−1)² = 1."],
                ["If ω is a complex cube root of unity, what is 1 + ω + ω²?", ["3", "1", "−1", "0"], "D", "The sum of the three cube roots of unity is zero."],
                ["What is the principal argument of 1 + i?", ["π/3", "π/4", "π/2", "π"], "B", "arg = tan⁻¹(1/1) = π/4."],
                ["What is (1 + i)²?", ["2i", "2", "1 + 2i", "0"], "A", "1 + 2i + i² = 1 + 2i − 1 = 2i."],
                ["What is the modulus of 5 − 12i?", ["17", "13", "169", "7"], "B", "√(25 + 144) = √169 = 13."],
                ["What is the value of i¹⁰³?", ["−i", "1", "i", "−1"], "A", "103 = 4 × 25 + 3, so i¹⁰³ = i³ = −i."],
                ["What is (2 + 3i) + (4 − i)?", ["6 + 4i", "8 − 3i", "6 + 2i", "−2 + 4i"], "C", "Add the real parts and the imaginary parts separately."]
            ]
        },
        {
            number: 4,
            name: "Polynomials and Polynomial Equations",
            questions: [
                ["What is the sum of the roots of 2x² − 5x + 3 = 0?", ["5/2", "−5/2", "3/2", "−3/2"], "A", "Sum of roots = −b/a = 5/2."],
                ["What is the nature of the roots of x² + 4 = 0?", ["Real and equal", "Imaginary", "Real and unequal", "Rational"], "B", "Discriminant = 0 − 16 < 0, so the roots (±2i) are imaginary."],
                ["What is the product of the roots of x² − 7x + 12 = 0?", ["7", "−7", "12", "−12"], "C", "Product of roots = c/a = 12."],
                ["What is the discriminant of x² + 2x + 1 = 0?", ["4", "2", "−4", "0"], "D", "b² − 4ac = 4 − 4 = 0, so the roots are equal."],
                ["Which equation has roots 2 and 3?", ["x² − 6x + 5 = 0", "x² + 5x + 6 = 0", "x² − 5x + 6 = 0", "x² − x − 6 = 0"], "C", "x² − (sum)x + (product) = x² − 5x + 6."],
                ["For what values of k does x² + kx + 9 = 0 have equal roots?", ["±9", "±3", "±36", "±6"], "D", "k² − 4(9) = 0 gives k = ±6."],
                ["What is the sum of the roots of x³ − 6x² + 11x − 6 = 0?", ["1", "6", "−6", "11"], "B", "For a cubic, the sum of the roots = −b/a = 6."],
                ["What is the remainder when x³ − 2x + 1 is divided by x − 2?", ["13", "5", "1", "3"], "B", "By the remainder theorem, f(2) = 8 − 4 + 1 = 5."],
                ["A quadratic equation with rational coefficients has 2 + √3 as a root. What is the other root?", ["2 − √3", "−2 − √3", "√3", "−2 + √3"], "A", "Irrational roots of such equations occur in conjugate pairs."],
                ["If α and β are the roots of x² − 4x + 1 = 0, what is α² + β²?", ["14", "16", "12", "18"], "A", "(α + β)² − 2αβ = 16 − 2 = 14."]
            ]
        },
        {
            number: 5,
            name: "Binomial Expansion",
            questions: [
                ["What is the coefficient of x² in the expansion of (1 + x)⁵?", ["10", "5", "20", "15"], "A", "The coefficient is ⁵C₂ = 10."],
                ["How many terms are there in the expansion of (a + b)⁸?", ["8", "9", "10", "16"], "B", "(a + b)ⁿ has n + 1 terms, so there are 9 terms."],
                ["Which is the middle term in the expansion of (x + y)⁶?", ["3rd term", "3rd and 4th terms", "4th term", "5th term"], "C", "There are 7 terms, so the middle term is the (6/2 + 1) = 4th term."],
                ["What is the sum of all binomial coefficients in (1 + x)ⁿ?", ["n", "n²", "2n", "2ⁿ"], "D", "Putting x = 1 gives ⁿC₀ + ⁿC₁ + … + ⁿCₙ = 2ⁿ."],
                ["What is the constant term in the expansion of (x + 1/x)⁴?", ["1", "6", "4", "8"], "B", "The term free of x is ⁴C₂ = 6."],
                ["What is the coefficient of x³ in the expansion of (1 + 2x)⁴?", ["32", "16", "4", "8"], "A", "⁴C₃ × 2³ = 4 × 8 = 32."],
                ["What is the value of ⁶C₂?", ["36", "12", "15", "30"], "C", "⁶C₂ = (6 × 5)/(2 × 1) = 15."],
                ["For what values of x is the infinite expansion of (1 + x)⁻¹ valid?", ["|x| > 1", "x = 1 only", "|x| < 1", "All real values"], "C", "A binomial series with a negative power converges only when |x| < 1."],
                ["What is the coefficient of x in the expansion of (3 + x)³?", ["27", "9", "3", "18"], "A", "³C₁ × 3² = 3 × 9 = 27."],
                ["What are the first three terms of the expansion of (1 + x)⁻¹?", ["1 + x + x²", "1 − x − x²", "1 + x − x²", "1 − x + x²"], "D", "(1 + x)⁻¹ = 1 − x + x² − x³ + …"]
            ]
        }
    ],

    "HSC:biology-1": [
        {
            number: 1,
            name: "Cell and its Structure",
            questions: [
                ["Which organelle is called the powerhouse of the cell?", ["Mitochondrion", "Ribosome", "Golgi body", "Lysosome"], "A", "Mitochondria produce most of the cell's ATP through aerobic respiration."],
                ["The plant cell wall is mainly made of which substance?", ["Chitin", "Cellulose", "Protein", "Lipid"], "B", "The plant cell wall is mostly cellulose."],
                ["Which organelle is the site of protein synthesis?", ["Lysosome", "Centriole", "Ribosome", "Vacuole"], "C", "Ribosomes translate mRNA into proteins."],
                ["Who first used the term 'cell'?", ["Robert Brown", "Schleiden", "Leeuwenhoek", "Robert Hooke"], "D", "Robert Hooke used the word 'cell' in 1665 after observing cork."],
                ["Which organelle is called the 'suicidal bag' of the cell?", ["Ribosome", "Golgi body", "Centrosome", "Lysosome"], "D", "Lysosomes contain enzymes that can digest the cell itself."],
                ["Who proposed the fluid mosaic model of the plasma membrane?", ["Singer and Nicolson", "Danielli and Davson", "Schleiden and Schwann", "Watson and Crick"], "A", "Singer and Nicolson proposed it in 1972."],
                ["What type of ribosome is found in prokaryotic cells?", ["60S", "80S", "40S", "70S"], "D", "Prokaryotes have 70S ribosomes; eukaryotic cytoplasm has 80S ribosomes."],
                ["Which base pairs with adenine in DNA?", ["Guanine", "Uracil", "Thymine", "Cytosine"], "C", "A pairs with T by two hydrogen bonds."],
                ["Which base is found in RNA but not in DNA?", ["Uracil", "Cytosine", "Thymine", "Adenine"], "A", "RNA has uracil in place of thymine."],
                ["How many nucleotides make up one codon?", ["4", "3", "2", "1"], "B", "A codon is a triplet of bases that codes for an amino acid."]
            ]
        },
        {
            number: 2,
            name: "Cell Division",
            questions: [
                ["In which stage of mitosis do the chromosomes line up at the equator?", ["Metaphase", "Prophase", "Anaphase", "Telophase"], "A", "In metaphase the chromosomes align on the metaphase (equatorial) plate."],
                ["How many daughter cells are produced by one meiotic division?", ["2", "4", "1", "8"], "B", "Meiosis I and II together produce four haploid daughter cells."],
                ["In which sub-stage of prophase I does crossing over occur?", ["Leptotene", "Zygotene", "Pachytene", "Diakinesis"], "C", "Crossing over between non-sister chromatids takes place in pachytene."],
                ["Which cell division is also called reduction division?", ["Mitosis", "Amitosis", "Binary fission", "Meiosis"], "D", "Meiosis halves the chromosome number, so it is called reduction division."],
                ["Which is the longest phase of the cell cycle?", ["Interphase", "Metaphase", "Prophase", "Telophase"], "A", "The cell grows and copies its DNA during interphase."],
                ["In which phase of interphase is DNA replicated?", ["G₀ phase", "G₁ phase", "S phase", "G₂ phase"], "C", "S stands for synthesis of DNA."],
                ["In which stage of mitosis do sister chromatids move to opposite poles?", ["Anaphase", "Metaphase", "Prophase", "Telophase"], "A", "The centromeres split and the chromatids are pulled apart in anaphase."],
                ["A cell with 46 chromosomes divides by mitosis. How many chromosomes does each daughter cell have?", ["44", "92", "23", "46"], "D", "Mitosis keeps the chromosome number the same."],
                ["In which sub-stage of prophase I does synapsis (pairing of homologous chromosomes) occur?", ["Diakinesis", "Zygotene", "Leptotene", "Diplotene"], "B", "Homologous chromosomes pair up in zygotene."],
                ["What is the division of the cytoplasm called?", ["Interkinesis", "Karyokinesis", "Crossing over", "Cytokinesis"], "D", "Karyokinesis is the division of the nucleus; cytokinesis is that of the cytoplasm."]
            ]
        },
        {
            number: 9,
            name: "Plant Physiology",
            questions: [
                ["Where does the light reaction of photosynthesis take place?", ["Thylakoid (grana)", "Stroma", "Cytoplasm", "Mitochondrial matrix"], "A", "The light reaction happens on the thylakoid membranes of the chloroplast."],
                ["Where in the cell does glycolysis occur?", ["Mitochondria", "Cytoplasm", "Nucleus", "Chloroplast"], "B", "Glycolysis takes place in the cytoplasm (cytosol)."],
                ["What is the loss of water as vapour from the aerial parts of a plant called?", ["Guttation", "Osmosis", "Transpiration", "Imbibition"], "C", "Water lost mainly through stomata as vapour is transpiration."],
                ["Which of the following is a C₄ plant?", ["Rice", "Wheat", "Pea", "Maize"], "D", "Maize (along with sugarcane) is a typical C₄ plant."],
                ["What is the first stable product of the C₃ (Calvin) cycle?", ["3-phosphoglyceric acid", "Pyruvic acid", "Citric acid", "Oxaloacetic acid"], "A", "CO₂ joins RuBP to form two molecules of 3-phosphoglyceric acid."],
                ["What is the source of the oxygen released in photosynthesis?", ["Carbon dioxide", "Glucose", "Chlorophyll", "Water"], "D", "Oxygen comes from the splitting (photolysis) of water."],
                ["Where does the Krebs cycle take place?", ["Cytoplasm", "Mitochondrial matrix", "Nucleus", "Chloroplast stroma"], "B", "The enzymes of the Krebs cycle are in the mitochondrial matrix."],
                ["Which cells control the opening and closing of stomata?", ["Companion cells", "Sieve cells", "Guard cells", "Root hair cells"], "C", "Guard cells change shape as they gain or lose water."],
                ["Which molecule is called the energy currency of the cell?", ["DNA", "RNA", "ATP", "Glucose"], "C", "ATP stores and supplies energy for cell activities."],
                ["What does yeast produce from glucose in anaerobic respiration?", ["Water and O₂", "Ethanol and CO₂", "Lactic acid only", "Starch and CO₂"], "B", "This process is called alcoholic fermentation."]
            ]
        }
    ],

    "HSC:biology-2": [
        {
            number: 3,
            name: "Digestion and Absorption",
            questions: [
                ["Which enzyme is present in human saliva?", ["Ptyalin (salivary amylase)", "Pepsin", "Trypsin", "Lipase"], "A", "Ptyalin begins the digestion of starch in the mouth."],
                ["Which organ produces bile?", ["Gall bladder", "Liver", "Pancreas", "Stomach"], "B", "Bile is produced by the liver and stored in the gall bladder."],
                ["Where is most digested food absorbed?", ["Stomach", "Large intestine", "Small intestine", "Oesophagus"], "C", "The villi of the small intestine absorb most digested food."],
                ["Pepsin acts on which type of food?", ["Carbohydrate", "Fat", "Vitamin", "Protein"], "D", "Pepsin in gastric juice breaks proteins into peptides."],
                ["How many permanent teeth does a normal adult human have?", ["28", "20", "36", "32"], "D", "An adult has 32 teeth: 8 incisors, 4 canines, 8 premolars and 12 molars."],
                ["Where is bile stored?", ["Gall bladder", "Pancreas", "Liver", "Duodenum"], "A", "Bile is made in the liver and stored in the gall bladder."],
                ["Which cells of the pancreas secrete insulin?", ["Acinar cells", "Alpha cells", "Beta cells", "Delta cells"], "C", "Beta cells of the islets of Langerhans secrete insulin."],
                ["Which enzyme digests fat?", ["Amylase", "Trypsin", "Pepsin", "Lipase"], "D", "Lipase breaks fat into fatty acids and glycerol."],
                ["What are the finger-like projections in the small intestine that absorb food called?", ["Villi", "Alveoli", "Nephrons", "Rugae"], "A", "Villi greatly increase the surface area for absorption."],
                ["What is the wave-like muscular movement that pushes food through the alimentary canal called?", ["Emulsification", "Peristalsis", "Diffusion", "Assimilation"], "B", "Peristalsis is the rhythmic contraction of the muscles of the gut wall."]
            ]
        },
        {
            number: 4,
            name: "Blood and Circulation",
            questions: [
                ["People with which blood group are known as universal donors?", ["O", "A", "B", "AB"], "A", "Group O red cells have no A or B antigens, so they can be given to all ABO groups."],
                ["What is the normal blood pressure of a healthy adult?", ["100/60 mmHg", "120/80 mmHg", "140/100 mmHg", "160/90 mmHg"], "B", "Normal adult blood pressure is about 120/80 mmHg."],
                ["Which structure is called the pacemaker of the heart?", ["AV node", "Bundle of His", "SA node", "Purkinje fibres"], "C", "The sinoatrial (SA) node starts each heartbeat."],
                ["Which element is present in haemoglobin?", ["Copper", "Magnesium", "Zinc", "Iron"], "D", "Each haem group contains an iron (Fe²⁺) ion that binds oxygen."],
                ["What is the average lifespan of a human red blood cell?", ["30 days", "120 days", "365 days", "7 days"], "B", "Red blood cells live for about 120 days."],
                ["Which blood vessel carries oxygenated blood from the lungs to the heart?", ["Pulmonary vein", "Pulmonary artery", "Aorta", "Vena cava"], "A", "The pulmonary veins are the only veins that carry oxygen-rich blood in adults."],
                ["Which blood component helps in clotting?", ["Haemoglobin", "Lymphocytes", "Platelets", "Red blood cells"], "C", "Platelets release factors that start blood clotting."],
                ["What is the double-layered membrane around the heart called?", ["Pericardium", "Pleura", "Meninges", "Peritoneum"], "A", "The pericardium protects the heart."],
                ["People with which blood group are known as universal recipients?", ["O", "B", "A", "AB"], "D", "Group AB plasma has no anti-A or anti-B antibodies."],
                ["Between which chambers of the heart is the tricuspid valve?", ["Left atrium and left ventricle", "Right atrium and right ventricle", "Right and left ventricles", "Right and left atria"], "B", "The tricuspid valve stops blood flowing back into the right atrium."]
            ]
        },
        {
            number: 11,
            name: "Genetics and Evolution",
            questions: [
                ["What is the phenotypic ratio in the F₂ generation of a monohybrid cross?", ["3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "1 : 1"], "A", "Mendel's monohybrid cross gives a 3 : 1 phenotypic ratio in F₂."],
                ["Who is known as the father of genetics?", ["Charles Darwin", "Gregor Johann Mendel", "Hugo de Vries", "Lamarck"], "B", "Mendel's experiments on pea plants founded genetics."],
                ["Who proposed the double-helix model of DNA?", ["Mendel and Morgan", "Darwin and Wallace", "Watson and Crick", "Hershey and Chase"], "C", "Watson and Crick proposed the double-helix model in 1953."],
                ["Colour blindness is an example of which type of inheritance?", ["Autosomal dominant", "Y-linked", "Autosomal recessive", "X-linked recessive"], "D", "The gene for red-green colour blindness is recessive and on the X chromosome."],
                ["What is the phenotypic ratio in the F₂ generation of a dihybrid cross?", ["1 : 1 : 1 : 1", "3 : 1", "9 : 3 : 3 : 1", "1 : 2 : 1"], "C", "This ratio shows independent assortment."],
                ["Who proposed the theory of natural selection in 'On the Origin of Species'?", ["Hugo de Vries", "Gregor Mendel", "Lamarck", "Charles Darwin"], "D", "Darwin's book was published in 1859."],
                ["Who proposed the theory of use and disuse of organs?", ["Charles Darwin", "Lamarck", "Weismann", "Thomas Hunt Morgan"], "B", "Lamarck explained evolution by the inheritance of acquired characters."],
                ["How many pairs of chromosomes are there in a human body cell?", ["44", "22", "46", "23"], "D", "Human body cells have 46 chromosomes in 23 pairs."],
                ["What is the F₂ phenotypic ratio in incomplete dominance?", ["1 : 2 : 1", "3 : 1", "2 : 1", "9 : 7"], "A", "The heterozygotes show an intermediate character, giving three phenotypes."],
                ["Archaeopteryx is regarded as a connecting link between which two groups?", ["Birds and mammals", "Fish and amphibians", "Reptiles and birds", "Amphibians and reptiles"], "C", "It had feathers like birds and teeth and a long tail like reptiles."]
            ]
        }
    ]
};
