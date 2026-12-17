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
                ["10 vernier divisions are equal to 9 main-scale divisions of 1 mm each. What is the vernier constant?", ["0.01 mm", "0.1 mm", "0.9 mm", "1 mm"], "B", "Vernier constant = 1 main-scale division − 1 vernier division = 1 mm − 0.9 mm = 0.1 mm."]
            ]
        },
        {
            number: 2,
            name: "Vectors",
            questions: [
                ["What is the magnitude of the vector A = 3î + 4ĵ?", ["7", "5", "25", "1"], "B", "|A| = √(3² + 4²) = √25 = 5."],
                ["What is the dot product of two perpendicular vectors?", ["Zero", "Maximum", "Equal to the product of their magnitudes", "Negative"], "A", "A · B = |A||B| cos 90° = 0."],
                ["What is the value of î × ĵ?", ["0", "−k̂", "k̂", "1"], "C", "By the right-hand rule for unit vectors, î × ĵ = k̂."],
                ["Two forces of equal magnitude F act at an angle of 120°. What is the magnitude of their resultant?", ["2F", "√3 F", "F", "0"], "C", "R² = F² + F² + 2F² cos 120° = 2F² − F² = F², so R = F."]
            ]
        },
        {
            number: 4,
            name: "Newtonian Mechanics",
            questions: [
                ["Newton's first law of motion defines which property of matter?", ["Momentum", "Inertia", "Impulse", "Power"], "B", "The first law states that a body keeps its state of rest or uniform motion unless a force acts, which is inertia."],
                ["What is the momentum of a 2 kg body moving at 5 m/s?", ["2.5 kg m s⁻¹", "7 kg m s⁻¹", "3 kg m s⁻¹", "10 kg m s⁻¹"], "D", "p = mv = 2 × 5 = 10 kg m s⁻¹."],
                ["Impulse is equal to the change in which quantity?", ["Momentum", "Velocity", "Kinetic energy", "Acceleration"], "A", "Impulse = F × t = change in linear momentum."],
                ["The motion of a rocket is based on which principle?", ["Conservation of energy", "Newton's first law", "Conservation of linear momentum", "Law of gravitation"], "C", "Exhaust gases are pushed backward and the rocket gains equal and opposite momentum."]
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
                ["How much heat is exchanged with the surroundings in an adiabatic process?", ["Maximum", "Equal to the work done", "Equal to the internal energy", "Zero"], "D", "In an adiabatic process no heat enters or leaves the system (ΔQ = 0)."]
            ]
        },
        {
            number: 2,
            name: "Static Electricity",
            questions: [
                ["What is the SI unit of electric charge?", ["Coulomb", "Ampere", "Volt", "Farad"], "A", "Charge is measured in coulombs (C); 1 C = 1 A × 1 s."],
                ["What is the approximate value of the Coulomb constant 1/(4πε₀)?", ["6.67 × 10⁻¹¹ N m² C⁻²", "9 × 10⁹ N m² C⁻²", "8.85 × 10⁻¹² N m² C⁻²", "3 × 10⁸ N m² C⁻²"], "B", "1/(4πε₀) ≈ 9 × 10⁹ N m² C⁻²."],
                ["What is the electric field inside a charged hollow conducting sphere?", ["Maximum", "Infinite", "Zero", "Equal to the field on the surface"], "C", "Charge stays on the outer surface, so the field inside a conductor is zero."],
                ["What is the SI unit of capacitance?", ["Henry", "Ohm", "Tesla", "Farad"], "D", "Capacitance C = Q/V and is measured in farads (F)."]
            ]
        },
        {
            number: 3,
            name: "Current Electricity",
            questions: [
                ["A current of 3 A flows when 12 V is applied across a wire. What is its resistance?", ["36 Ω", "4 Ω", "0.25 Ω", "15 Ω"], "B", "R = V / I = 12 / 3 = 4 Ω."],
                ["Kirchhoff's current law is based on the conservation of what?", ["Charge", "Energy", "Momentum", "Mass"], "A", "The total current entering a junction equals the total leaving it, so charge is conserved."],
                ["What is the SI unit of resistivity?", ["Ω", "Ω m⁻¹", "Ω m", "Siemens"], "C", "ρ = RA/L, so its unit is Ω × m² / m = Ω m."],
                ["What is the equivalent resistance of two 6 Ω resistors connected in parallel?", ["12 Ω", "6 Ω", "36 Ω", "3 Ω"], "D", "1/R = 1/6 + 1/6 = 1/3, so R = 3 Ω."]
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
                ["What does the skull-and-crossbones hazard symbol mean?", ["Flammable", "Corrosive", "Explosive", "Toxic"], "D", "The skull-and-crossbones pictogram warns that a substance is toxic (poisonous)."]
            ]
        },
        {
            number: 2,
            name: "Qualitative Chemistry",
            questions: [
                ["What is the maximum number of electrons in the third shell (n = 3)?", ["8", "9", "18", "32"], "C", "The maximum number of electrons in a shell is 2n² = 2 × 3² = 18."],
                ["Which subshell has azimuthal quantum number l = 2?", ["s", "p", "d", "f"], "C", "l = 0, 1, 2, 3 correspond to the s, p, d and f subshells."],
                ["What colour does sodium give in a flame test?", ["Golden yellow", "Brick red", "Lilac", "Apple green"], "A", "Sodium ions give a characteristic golden-yellow flame."],
                ["According to the Aufbau principle, which orbital is filled immediately after 4s?", ["4p", "5s", "4d", "3d"], "D", "By the (n + l) rule, 3d (n + l = 5, lower n) fills before 4p."]
            ]
        },
        {
            number: 3,
            name: "Periodic Properties of Elements and Chemical Bonding",
            questions: [
                ["Which element is the most electronegative?", ["Oxygen", "Fluorine", "Chlorine", "Nitrogen"], "B", "Fluorine has the highest electronegativity (4.0 on the Pauling scale)."],
                ["What type of bond is present in sodium chloride (NaCl)?", ["Ionic", "Covalent", "Metallic", "Hydrogen"], "A", "Na transfers an electron to Cl, forming Na⁺ and Cl⁻ ions held by ionic bonds."],
                ["What is the shape of a methane (CH₄) molecule?", ["Linear", "Trigonal planar", "Tetrahedral", "Bent"], "C", "Carbon is sp³ hybridised, giving a tetrahedral shape with 109.5° bond angles."],
                ["How does ionisation energy generally change from left to right across a period?", ["Decreases", "Remains the same", "Decreases and then increases", "Increases"], "D", "Nuclear charge increases while the atomic radius decreases, so ionisation energy increases."]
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
                ["What is the pH of pure water at 25 °C?", ["0", "1", "14", "7"], "D", "In pure water [H⁺] = 10⁻⁷ mol L⁻¹, so pH = 7 (neutral)."]
            ]
        },
        {
            number: 2,
            name: "Organic Chemistry",
            questions: [
                ["What is the general formula of alkanes?", ["CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙHₙ"], "B", "Alkanes are saturated hydrocarbons with the general formula CₙH₂ₙ₊₂."],
                ["Which functional group is present in alcohols?", ["−OH", "−COOH", "−CHO", "−NH₂"], "A", "Alcohols contain the hydroxyl (−OH) group."],
                ["What is the IUPAC name of CH₃COOH?", ["Methanoic acid", "Propanoic acid", "Ethanoic acid", "Ethanol"], "C", "CH₃COOH has two carbon atoms and a carboxylic acid group: ethanoic acid (acetic acid)."],
                ["What is the molecular formula of benzene?", ["C₆H₁₂", "C₆H₁₄", "C₆H₁₀", "C₆H₆"], "D", "Benzene is the aromatic ring compound C₆H₆."]
            ]
        },
        {
            number: 3,
            name: "Quantitative Chemistry",
            questions: [
                ["How many particles are present in one mole of a substance?", ["6.022 × 10²³", "6.022 × 10²²", "3.011 × 10²³", "1.66 × 10⁻²⁴"], "A", "One mole contains Avogadro's number (6.022 × 10²³) of particles."],
                ["What is the molar mass of H₂SO₄?", ["96 g mol⁻¹", "49 g mol⁻¹", "98 g mol⁻¹", "100 g mol⁻¹"], "C", "2(1) + 32 + 4(16) = 98 g mol⁻¹."],
                ["4 g of NaOH is dissolved to make 1 L of solution. What is its molarity?", ["1 M", "0.1 M", "0.4 M", "4 M"], "B", "Moles = 4 / 40 = 0.1 mol in 1 L, so the solution is 0.1 M."],
                ["What volume does 1 mole of an ideal gas occupy at STP?", ["11.2 L", "24.0 L", "1 L", "22.4 L"], "D", "At STP (273 K, 1 atm) one mole of an ideal gas occupies 22.4 L."]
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
                ["Which is equal to (AB)ᵀ?", ["AᵀBᵀ", "AB", "BA", "BᵀAᵀ"], "D", "The transpose of a product reverses the order: (AB)ᵀ = BᵀAᵀ."]
            ]
        },
        {
            number: 3,
            name: "Straight Lines",
            questions: [
                ["What is the slope of the line through (1, 2) and (3, 6)?", ["2", "1/2", "4", "3"], "A", "m = (6 − 2)/(3 − 1) = 4/2 = 2."],
                ["Which describes the lines y = 2x + 1 and y = −x/2 + 3?", ["Parallel", "Perpendicular", "Coincident", "Inclined at 45°"], "B", "The product of the slopes is 2 × (−1/2) = −1, so the lines are perpendicular."],
                ["What is the distance between the points (0, 0) and (3, 4)?", ["7", "25", "5", "1"], "C", "d = √(3² + 4²) = √25 = 5."],
                ["What is the x-intercept of the line 2x + 3y = 6?", ["2", "6", "−3", "3"], "D", "Putting y = 0 gives 2x = 6, so x = 3."]
            ]
        },
        {
            number: 9,
            name: "Differentiation",
            questions: [
                ["What is d/dx (x³)?", ["3x²", "x²", "3x³", "x⁴/4"], "A", "By the power rule, d/dx (xⁿ) = nxⁿ⁻¹ = 3x²."],
                ["What is d/dx (sin x)?", ["−cos x", "cos x", "−sin x", "tan x"], "B", "The derivative of sin x is cos x."],
                ["What is d/dx (eˣ)?", ["xeˣ⁻¹", "1", "eˣ", "ln x"], "C", "eˣ is its own derivative."],
                ["What is d/dx (ln x), for x > 0?", ["ln x", "x", "eˣ", "1/x"], "D", "The derivative of the natural logarithm is 1/x."]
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
                ["What is the value of i⁴?", ["i", "−1", "−i", "1"], "D", "i⁴ = (i²)² = (−1)² = 1."]
            ]
        },
        {
            number: 4,
            name: "Polynomials and Polynomial Equations",
            questions: [
                ["What is the sum of the roots of 2x² − 5x + 3 = 0?", ["5/2", "−5/2", "3/2", "−3/2"], "A", "Sum of roots = −b/a = 5/2."],
                ["What is the nature of the roots of x² + 4 = 0?", ["Real and equal", "Imaginary", "Real and unequal", "Rational"], "B", "Discriminant = 0 − 16 < 0, so the roots (±2i) are imaginary."],
                ["What is the product of the roots of x² − 7x + 12 = 0?", ["7", "−7", "12", "−12"], "C", "Product of roots = c/a = 12."],
                ["What is the discriminant of x² + 2x + 1 = 0?", ["4", "2", "−4", "0"], "D", "b² − 4ac = 4 − 4 = 0, so the roots are equal."]
            ]
        },
        {
            number: 5,
            name: "Binomial Expansion",
            questions: [
                ["What is the coefficient of x² in the expansion of (1 + x)⁵?", ["10", "5", "20", "15"], "A", "The coefficient is ⁵C₂ = 10."],
                ["How many terms are there in the expansion of (a + b)⁸?", ["8", "9", "10", "16"], "B", "(a + b)ⁿ has n + 1 terms, so there are 9 terms."],
                ["Which is the middle term in the expansion of (x + y)⁶?", ["3rd term", "3rd and 4th terms", "4th term", "5th term"], "C", "There are 7 terms, so the middle term is the (6/2 + 1) = 4th term."],
                ["What is the sum of all binomial coefficients in (1 + x)ⁿ?", ["n", "n²", "2n", "2ⁿ"], "D", "Putting x = 1 gives ⁿC₀ + ⁿC₁ + … + ⁿCₙ = 2ⁿ."]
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
                ["Who first used the term 'cell'?", ["Robert Brown", "Schleiden", "Leeuwenhoek", "Robert Hooke"], "D", "Robert Hooke used the word 'cell' in 1665 after observing cork."]
            ]
        },
        {
            number: 2,
            name: "Cell Division",
            questions: [
                ["In which stage of mitosis do the chromosomes line up at the equator?", ["Metaphase", "Prophase", "Anaphase", "Telophase"], "A", "In metaphase the chromosomes align on the metaphase (equatorial) plate."],
                ["How many daughter cells are produced by one meiotic division?", ["2", "4", "1", "8"], "B", "Meiosis I and II together produce four haploid daughter cells."],
                ["In which sub-stage of prophase I does crossing over occur?", ["Leptotene", "Zygotene", "Pachytene", "Diakinesis"], "C", "Crossing over between non-sister chromatids takes place in pachytene."],
                ["Which cell division is also called reduction division?", ["Mitosis", "Amitosis", "Binary fission", "Meiosis"], "D", "Meiosis halves the chromosome number, so it is called reduction division."]
            ]
        },
        {
            number: 9,
            name: "Plant Physiology",
            questions: [
                ["Where does the light reaction of photosynthesis take place?", ["Thylakoid (grana)", "Stroma", "Cytoplasm", "Mitochondrial matrix"], "A", "The light reaction happens on the thylakoid membranes of the chloroplast."],
                ["Where in the cell does glycolysis occur?", ["Mitochondria", "Cytoplasm", "Nucleus", "Chloroplast"], "B", "Glycolysis takes place in the cytoplasm (cytosol)."],
                ["What is the loss of water as vapour from the aerial parts of a plant called?", ["Guttation", "Osmosis", "Transpiration", "Imbibition"], "C", "Water lost mainly through stomata as vapour is transpiration."],
                ["Which of the following is a C₄ plant?", ["Rice", "Wheat", "Pea", "Maize"], "D", "Maize (along with sugarcane) is a typical C₄ plant."]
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
                ["Pepsin acts on which type of food?", ["Carbohydrate", "Fat", "Vitamin", "Protein"], "D", "Pepsin in gastric juice breaks proteins into peptides."]
            ]
        },
        {
            number: 4,
            name: "Blood and Circulation",
            questions: [
                ["People with which blood group are known as universal donors?", ["O", "A", "B", "AB"], "A", "Group O red cells have no A or B antigens, so they can be given to all ABO groups."],
                ["What is the normal blood pressure of a healthy adult?", ["100/60 mmHg", "120/80 mmHg", "140/100 mmHg", "160/90 mmHg"], "B", "Normal adult blood pressure is about 120/80 mmHg."],
                ["Which structure is called the pacemaker of the heart?", ["AV node", "Bundle of His", "SA node", "Purkinje fibres"], "C", "The sinoatrial (SA) node starts each heartbeat."],
                ["Which element is present in haemoglobin?", ["Copper", "Magnesium", "Zinc", "Iron"], "D", "Each haem group contains an iron (Fe²⁺) ion that binds oxygen."]
            ]
        },
        {
            number: 11,
            name: "Genetics and Evolution",
            questions: [
                ["What is the phenotypic ratio in the F₂ generation of a monohybrid cross?", ["3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "1 : 1"], "A", "Mendel's monohybrid cross gives a 3 : 1 phenotypic ratio in F₂."],
                ["Who is known as the father of genetics?", ["Charles Darwin", "Gregor Johann Mendel", "Hugo de Vries", "Lamarck"], "B", "Mendel's experiments on pea plants founded genetics."],
                ["Who proposed the double-helix model of DNA?", ["Mendel and Morgan", "Darwin and Wallace", "Watson and Crick", "Hershey and Chase"], "C", "Watson and Crick proposed the double-helix model in 1953."],
                ["Colour blindness is an example of which type of inheritance?", ["Autosomal dominant", "Y-linked", "Autosomal recessive", "X-linked recessive"], "D", "The gene for red-green colour blindness is recessive and on the X chromosome."]
            ]
        }
    ]
};
