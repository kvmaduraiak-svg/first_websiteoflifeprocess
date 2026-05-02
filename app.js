// App State and Routing
document.addEventListener('DOMContentLoaded', () => {
    
    const navItems = document.querySelectorAll('.nav-item');
    const modules = document.querySelectorAll('.module');
    const moduleTitle = document.getElementById('current-module-title');

    // Navigation logic
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            const targetTitle = item.innerText.trim();
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            modules.forEach(mod => mod.classList.remove('active'));
            document.getElementById(`module-${target}`).classList.add('active');
            moduleTitle.innerText = targetTitle;
        });
    });

    // Helper: Create animated particles
    function createParticles(containerClass, pClass, text, count, startX, startY, moveX, moveY, duration, removeOnFinish = true) {
        const container = document.querySelector(containerClass);
        if(!container) return;
        for(let i=0; i<count; i++) {
            let p = document.createElement('div');
            p.className = `particle ${pClass}`;
            p.innerText = text;
            
            // Randomize start around base coordinates
            let rx = startX + (Math.random() * 20 - 10);
            let ry = startY + (Math.random() * 20 - 10);
            
            p.style.left = `${rx}%`;
            p.style.top = `${ry}%`;
            container.appendChild(p);

            let anim = p.animate([
                { opacity: 0, transform: 'translate(0,0)' },
                { opacity: 1, transform: `translate(${moveX/2}px, ${moveY/2}px)` },
                { opacity: 0, transform: `translate(${moveX}px, ${moveY}px)` }
            ], {
                duration: duration + Math.random()*500,
                easing: 'ease-in-out'
            });
            
            if(removeOnFinish) {
                anim.onfinish = () => p.remove();
            }
        }
    }

    /* --- 1. Photosynthesis Module --- */
    const sunBtn = document.getElementById('btn-sunlight');
    const waterBtn = document.getElementById('btn-water');
    const co2Btn = document.getElementById('btn-co2');
    const photoStatus = document.getElementById('status-photosynthesis');
    const sunElement = document.querySelector('.sun');
    
    let hasSun = false; let hasWater = false; let hasCo2 = false;

    function checkPhotosynthesis() {
        if (hasSun && hasWater && hasCo2) {
            photoStatus.innerHTML = "<span style='color:#4ade80'>Photosynthesis is happening! Glucose and O₂ are being produced in the leaf.</span>";
            // O2 leaves the leaf, Glucose goes into the leaf
            createParticles('.o2-particles', 'p-o2', 'O₂', 6, 50, 50, 80, -100, 3000);
            createParticles('.glucose-particles', 'p-glucose', 'C₆', 4, 50, 50, -50, 100, 3000);
        } else {
            let missing = [];
            if(!hasSun) missing.push("Sunlight");
            if(!hasWater) missing.push("Water");
            if(!hasCo2) missing.push("CO₂");
            photoStatus.innerText = `Waiting for: ${missing.join(', ')}`;
        }
    }

    sunBtn.addEventListener('click', () => {
        hasSun = !hasSun;
        sunElement.classList.toggle('active');
        sunBtn.classList.toggle('outline');
        checkPhotosynthesis();
    });

    waterBtn.addEventListener('click', () => {
        hasWater = true; waterBtn.disabled = true;
        // Water comes from stem (bottom)
        createParticles('.h2o-particles', 'p-h2o', 'H₂O', 10, 50, 90, 0, -100, 2000);
        setTimeout(() => { hasWater = false; waterBtn.disabled = false; checkPhotosynthesis(); }, 3000);
        checkPhotosynthesis();
    });

    co2Btn.addEventListener('click', () => {
        hasCo2 = true; co2Btn.disabled = true;
        // CO2 comes from air (sides/top)
        createParticles('.co2-particles', 'p-co2', 'CO₂', 10, 10, 50, 100, 0, 2000);
        setTimeout(() => { hasCo2 = false; co2Btn.disabled = false; checkPhotosynthesis(); }, 3000);
        checkPhotosynthesis();
    });

    /* --- 2. Digestion Module --- */
    const startDigBtn = document.getElementById('btn-eat');
    const resetDigBtn = document.getElementById('btn-reset-digestion');
    const digStatus = document.getElementById('status-digestion');
    const organDetails = document.getElementById('organ-details');
    const bolus = document.querySelector('.food-bolus');

    // Approximate percentages over the generated diagram
    const digestionSteps = [
        { organ: 'Mouth', top: 5, left: 50, scale: 1, color: '#84cc16', time: 2000, desc: "<strong>Mouth:</strong> Physical breakdown (chewing) and chemical breakdown (salivary amylase on starch)." },
        { organ: 'Esophagus', top: 25, left: 50, scale: 0.9, color: '#a3e635', time: 1500, desc: "<strong>Esophagus:</strong> Peristalsis pushes the bolus down. No active breakdown here." },
        { organ: 'Stomach', top: 45, left: 55, scale: 0.7, color: '#fde047', time: 3000, desc: "<strong>Stomach:</strong> Churning mixes food. HCl creates acidic medium. Pepsin breaks down proteins into peptides. Bolus becomes liquid chyme." },
        { organ: 'Small Intestine', top: 65, left: 50, scale: 0.4, color: '#fbbf24', time: 4000, desc: "<strong>Small Intestine:</strong> Bile emulsifies fats. Pancreatic enzymes complete digestion. Villi absorb nutrients into blood. The mass shrinks significantly." },
        { organ: 'Large Intestine', top: 80, left: 50, scale: 0.5, color: '#78350f', time: 3000, desc: "<strong>Large Intestine:</strong> Water is absorbed from the undigested food. Waste solidifies into feces." }
    ];

    let digTimeout;

    startDigBtn.addEventListener('click', () => {
        startDigBtn.disabled = true;
        bolus.style.opacity = 1;
        bolus.style.transform = `translate(-50%, -50%) scale(1)`;
        bolus.style.background = '#84cc16';
        runDigestionStep(0);
    });

    resetDigBtn.addEventListener('click', () => {
        clearTimeout(digTimeout);
        bolus.style.opacity = 0;
        bolus.style.top = '5%';
        startDigBtn.disabled = false;
        digStatus.innerText = "Reset. Ready to start.";
        organDetails.innerHTML = "";
    });

    function runDigestionStep(stepIndex) {
        if(stepIndex >= digestionSteps.length) {
            digStatus.innerText = "Digestion complete. Waste ready for egestion.";
            return;
        }

        const step = digestionSteps[stepIndex];
        
        digStatus.innerText = `Currently in: ${step.organ}`;
        organDetails.innerHTML = step.desc;

        bolus.style.top = `${step.top}%`;
        bolus.style.left = `${step.left}%`;
        bolus.style.transform = `translate(-50%, -50%) scale(${step.scale})`;
        bolus.style.background = step.color;

        digTimeout = setTimeout(() => runDigestionStep(stepIndex + 1), step.time);
    }

    /* --- 3. Breathing Module --- */
    const inhaleBtn = document.getElementById('btn-inhale');
    const exhaleBtn = document.getElementById('btn-exhale');
    const breathStatus = document.getElementById('status-breathing');
    const lungsImg = document.querySelector('.lungs-img');

    inhaleBtn.addEventListener('click', () => {
        lungsImg.classList.add('inhaling');
        breathStatus.innerText = "Inhaling: Diaphragm moves down, lungs expand. O2 enters.";
        createParticles('.air-particles', 'p-o2', 'O₂', 15, 50, 10, 0, 150, 1500);
    });

    exhaleBtn.addEventListener('click', () => {
        lungsImg.classList.remove('inhaling');
        breathStatus.innerText = "Exhaling: Diaphragm moves up, lungs deflate. CO2 leaves.";
        createParticles('.air-particles', 'p-co2', 'CO₂', 15, 50, 60, 0, -150, 1500);
    });

    /* --- 4. Double Circulation Module --- */
    const beatBtn = document.getElementById('btn-heartbeat');
    const heartImg = document.querySelector('.heart-img');
    const circStatus = document.getElementById('status-circulation');
    const circParticles = document.querySelector('.blood-flow-particles');
    
    let isCirculating = false;
    let circInterval;

    beatBtn.addEventListener('click', () => {
        isCirculating = !isCirculating;
        if(isCirculating) {
            heartImg.classList.add('beating');
            beatBtn.innerText = "Stop Circulation";
            circStatus.innerText = "Double Circulation active. Red: Oxygenated, Blue: Deoxygenated.";
            startBloodFlow();
        } else {
            heartImg.classList.remove('beating');
            beatBtn.innerText = "Start Circulation";
            circStatus.innerText = "Circulation stopped.";
            clearInterval(circInterval);
            circParticles.innerHTML = '';
        }
    });

    function startBloodFlow() {
        // Path 1: Vena Cava (Body) -> RA -> RV -> Pulmonary Artery (Lungs) -> Blue (Deoxygenated)
        const bluePath = [
            {x: 40, y: 80}, // Vena Cava (bottom)
            {x: 40, y: 50}, // Right Atrium
            {x: 45, y: 65}, // Right Ventricle
            {x: 55, y: 35}, // Pulmonary Artery
            {x: 50, y: 15}  // Lungs (top)
        ];
        
        // Path 2: Pulmonary Vein (Lungs) -> LA -> LV -> Aorta (Body) -> Red (Oxygenated)
        const redPath = [
            {x: 60, y: 15}, // Lungs (top right)
            {x: 65, y: 45}, // Pulmonary Vein into Left Atrium
            {x: 55, y: 65}, // Left Ventricle
            {x: 45, y: 35}, // Aorta
            {x: 50, y: 80}  // Body (bottom)
        ];

        circInterval = setInterval(() => {
            spawnCellPath('blood-blue', bluePath);
            spawnCellPath('blood-red', redPath);
        }, 800);
    }

    function spawnCellPath(type, waypoints) {
        let cell = document.createElement('div');
        cell.className = `blood-cell ${type}`;
        
        // slight jitter
        let jX = Math.random()*4-2; let jY = Math.random()*4-2;
        
        cell.style.left = `${waypoints[0].x + jX}%`;
        cell.style.top = `${waypoints[0].y + jY}%`;
        circParticles.appendChild(cell);

        // Map waypoints to keyframes
        const keyframes = waypoints.map(wp => ({
            top: `${wp.y + jY}%`,
            left: `${wp.x + jX}%`
        }));

        cell.animate(keyframes, { 
            duration: 3500, 
            easing: 'linear',
            fill: 'forwards' 
        }).onfinish = () => cell.remove();
    }

    /* --- 5. Excretion Module --- */
    const exBtn = document.getElementById('btn-ultrafiltration');
    const excStatus = document.getElementById('status-excretion');
    const excContainer = document.querySelector('.excretion-particles');

    exBtn.addEventListener('click', () => {
        exBtn.disabled = true;
        
        // Step 1: Blood arrives
        excStatus.innerHTML = "<strong>1. Ultrafiltration:</strong> High pressure in glomerulus forces filtrate out of blood.";
        
        // spawn filtrate mix at glomerulus area (approx top left)
        for(let i=0; i<10; i++) {
            let p = document.createElement('div');
            let type = Math.random() > 0.5 ? 'uf-urea' : (Math.random() > 0.5 ? 'uf-glucose' : 'uf-water');
            p.className = `uf-particle ${type}`;
            p.style.top = '30%'; p.style.left = '30%';
            excContainer.appendChild(p);
            
            // Step 2: Move to PCT and loop
            let anim = p.animate([
                { top: '30%', left: '30%' },
                { top: '40%', left: '40%' }, // PCT
                { top: '70%', left: '45%' }, // Loop down
                { top: '40%', left: '55%' }, // Loop up
                { top: '30%', left: '65%' }, // DCT
                { top: '80%', left: '75%' }  // Collecting Duct
            ], { duration: 6000 + Math.random()*1000, fill: 'forwards' });

            // During animation, reabsorb useful substances
            setTimeout(() => {
                excStatus.innerHTML = "<strong>2. Selective Reabsorption:</strong> Useful glucose (green) and water (blue) are reabsorbed into blood capillaries.";
                if(type !== 'uf-urea') {
                    // pull away from tubule into "blood"
                    anim.pause();
                    p.animate([
                        { transform: 'translate(0,0)' },
                        { transform: 'translate(-30px, 0)', opacity: 0 }
                    ], {duration: 1000}).onfinish = () => p.remove();
                }
            }, 3000);

            if(type === 'uf-urea') {
                anim.onfinish = () => {
                    p.style.opacity = 0;
                    setTimeout(()=>p.remove(), 500);
                };
            }
        }

        setTimeout(() => {
            excStatus.innerHTML = "<strong>3. Secretion & Excretion:</strong> Urea (yellow) continues to collecting duct as urine.";
            exBtn.disabled = false;
        }, 7000);
    });

    /* --- 6. Plant Transport Module --- */
    const transpireBtn = document.getElementById('btn-transpiration');
    const translocateBtn = document.getElementById('btn-translocation');
    const ptStatus = document.getElementById('status-plant-transport');
    const xContainer = document.querySelector('.xylem-flow');
    const pContainer = document.querySelector('.phloem-flow');

    transpireBtn.addEventListener('click', () => {
        ptStatus.innerText = "Xylem: Transpiration pull moves water upwards.";
        transpireBtn.disabled = true;
        
        for(let i=0; i<8; i++) {
            setTimeout(() => {
                let drop = document.createElement('div');
                drop.className = 'water-drop';
                drop.style.bottom = '10%'; drop.style.left = `${40 + Math.random()*10}%`;
                xContainer.appendChild(drop);

                drop.animate([
                    { bottom: '10%', opacity: 1 },
                    { bottom: '80%', opacity: 0 }
                ], { duration: 2500, fill: 'forwards' }).onfinish = () => drop.remove();
            }, i * 300);
        }
        setTimeout(() => transpireBtn.disabled = false, 3000);
    });

    translocateBtn.addEventListener('click', () => {
        ptStatus.innerText = "Phloem: Translocation uses ATP to move food from source (leaf) to sink.";
        translocateBtn.disabled = true;

        for(let i=0; i<6; i++) {
            setTimeout(() => {
                let food = document.createElement('div');
                food.className = 'food-blob';
                food.style.top = '30%'; food.style.left = `${50 + Math.random()*10}%`;
                pContainer.appendChild(food);

                // Move down
                food.animate([
                    { top: '30%', opacity: 1 },
                    { top: '90%', opacity: 0 }
                ], { duration: 3000, fill: 'forwards' }).onfinish = () => food.remove();
            }, i * 500);
        }
        setTimeout(() => translocateBtn.disabled = false, 3500);
    });

});
