// ============================================
// COMMANDER IN CHIEF - A Political Choice Game
// Episode-style interactive story
// ============================================

// === CONSTANTS ===
const SKIN_TONES = ['#FDDBB4','#E8B98D','#D4956B','#B07050','#8B5E3C','#5C3A1E'];
const HAIR_COLORS = ['#2C1B0E','#6B3A2A','#C4944A','#E8D5A3','#8C8C8C','#B8342A'];
const SUIT_COLORS = ['#1a1a2e','#2d3436','#0c2461','#6c1d1d'];
const TIE_COLORS = ['#8B0000','#00308F','#c9a84c','#2d572c','#4a0080'];
const PARTIES = [
    { id:'democrat', name:'Democratic Party', color:'#0015BC', icon:'D', desc:'Center-left, progressive policies, social programs' },
    { id:'republican', name:'Republican Party', color:'#E9141D', icon:'R', desc:'Center-right, traditional values, free market' },
    { id:'libertarian', name:'Libertarian Party', color:'#FED105', icon:'L', desc:'Individual liberty, limited government, free markets' },
    { id:'green', name:'Green Party', color:'#17AA5C', icon:'G', desc:'Environmental justice, social equality, grassroots democracy' },
    { id:'constitution', name:'Constitution Party', color:'#A356DE', icon:'C', desc:'Strict constitutionalism, limited federal government' },
    { id:'reform', name:'Reform Party', color:'#FF6600', icon:'RF', desc:'Government reform, fiscal responsibility, trade reform' },
    { id:'independent', name:'Independent', color:'#888888', icon:'I', desc:'No party affiliation, forge your own path' },
    { id:'socialist', name:'Democratic Socialists', color:'#EC1F27', icon:'DS', desc:'Democratic socialism, workers rights, universal programs' },
    { id:'forward', name:'Forward Party', color:'#FF9B00', icon:'F', desc:'Not left, not right — forward. Pragmatic solutions' }
];

// NPC Characters
const NPCS = {
    jordan: { name:'Jordan Blake', role:'Campaign Manager', skinTone:'#E8B98D', hairColor:'#2C1B0E', hairStyle:0, suitColor:'#2d3436', tieColor:'#c9a84c', gender:'male' },
    hayes: { name:'Sen. Patricia Hayes', role:'VP Candidate', skinTone:'#FDDBB4', hairColor:'#8C8C8C', hairStyle:2, suitColor:'#0c2461', tieColor:null, gender:'female' },
    chen: { name:'Gov. Marcus Chen', role:'VP Candidate', skinTone:'#D4956B', hairColor:'#2C1B0E', hairStyle:0, suitColor:'#1a1a2e', tieColor:'#8B0000', gender:'male' },
    williams: { name:'Dr. Sarah Williams', role:'VP Candidate', skinTone:'#8B5E3C', hairColor:'#2C1B0E', hairStyle:1, suitColor:'#2d3436', tieColor:null, gender:'female' },
    crawford: { name:'James Crawford', role:'Opposition', skinTone:'#FDDBB4', hairColor:'#E8D5A3', hairStyle:3, suitColor:'#6c1d1d', tieColor:'#E9141D', gender:'male' },
    nash: { name:'Gen. Robert Nash', role:'Military Advisor', skinTone:'#E8B98D', hairColor:'#8C8C8C', hairStyle:3, suitColor:'#2d3436', tieColor:null, gender:'male', uniform:true },
    vasquez: { name:'Elena Vasquez', role:'Press Secretary', skinTone:'#B07050', hairColor:'#2C1B0E', hairStyle:2, suitColor:'#0c2461', tieColor:null, gender:'female' },
    petrov: { name:'President Volkov', role:'Foreign Leader', skinTone:'#FDDBB4', hairColor:'#8C8C8C', hairStyle:3, suitColor:'#1a1a2e', tieColor:'#8B0000', gender:'male' },
    morrison: { name:'Diana Morrison', role:'News Anchor', skinTone:'#D4956B', hairColor:'#B8342A', hairStyle:2, suitColor:'#1a1a2e', tieColor:null, gender:'female' },
    narrator: { name:'Narrator', role:'', skinTone:'', hairColor:'', hairStyle:0, suitColor:'', tieColor:'', gender:'male' }
};

// === GAME STATE ===
let G = {
    screen: 'title',
    player: { name:'Alex', gender:'male', skinTone:0, hairStyle:0, hairColor:0, suitColor:0, party:null },
    stats: { approval:50, economy:50, military:50, international:50, partyUnity:50 },
    gems: 50,
    chapter: 0,
    sceneIndex: 0,
    dialogueIndex: 0,
    typewriterText: '',
    typewriterIndex: 0,
    typewriterTimer: null,
    typewriterDone: false,
    showingChoices: false,
    waitingForTap: false,
    choices: {},
    vpChoice: null,
    transitioning: false,
    currentScene: null,
    currentDialogue: null,
    animFrame: null,
    canvasW: 0,
    canvasH: 0
};

// === CANVAS SETUP ===
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let dpr = window.devicePixelRatio || 1;

function resizeCanvas() {
    G.canvasW = window.innerWidth;
    G.canvasH = window.innerHeight;
    canvas.width = G.canvasW * dpr;
    canvas.height = G.canvasH * dpr;
    canvas.style.width = G.canvasW + 'px';
    canvas.style.height = G.canvasH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderScene();
}
window.addEventListener('resize', resizeCanvas);

// === UTILITY ===
function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return {r,g,b};
}
function darkenHex(hex, amt) {
    const c = hexToRgb(hex);
    return `rgb(${clamp(c.r-amt,0,255)},${clamp(c.g-amt,0,255)},${clamp(c.b-amt,0,255)})`;
}
function lightenHex(hex, amt) {
    const c = hexToRgb(hex);
    return `rgb(${clamp(c.r+amt,0,255)},${clamp(c.g+amt,0,255)},${clamp(c.b+amt,0,255)})`;
}


// === CHARACTER DRAWING ===
function drawCharacter(ctx, config, cx, baseY, scale, expression) {
    if (!config || config.skinTone === undefined || config.skinTone === null || config.skinTone === '') return;
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);
    const skin = typeof config.skinTone === 'number' ? SKIN_TONES[config.skinTone] : config.skinTone;
    const hair = typeof config.hairColor === 'number' ? HAIR_COLORS[config.hairColor] : config.hairColor;
    const suit = typeof config.suitColor === 'number' ? SUIT_COLORS[config.suitColor] : config.suitColor;
    const tie = config.tieColor || '#8B0000';
    const isFemale = config.gender === 'female';
    const expr = expression || 'neutral';

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(0, -2, 30, 6, 0, 0, Math.PI*2);
    ctx.fill();

    // Shoes
    ctx.fillStyle = '#1a1a1a';
    if (isFemale) {
        ctx.beginPath(); ctx.ellipse(-12, -6, 10, 5, -0.1, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(12, -6, 10, 5, 0.1, 0, Math.PI*2); ctx.fill();
    } else {
        roundRect(ctx, -22, -14, 18, 14, 3); ctx.fill();
        roundRect(ctx, 4, -14, 18, 14, 3); ctx.fill();
    }

    // Legs/Pants
    ctx.fillStyle = darkenHex(suit, 15);
    if (isFemale) {
        // Skirt or pants
        ctx.beginPath();
        ctx.moveTo(-22, -120);
        ctx.lineTo(-18, -14);
        ctx.lineTo(-4, -14);
        ctx.lineTo(-6, -120);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(6, -120);
        ctx.lineTo(4, -14);
        ctx.lineTo(18, -14);
        ctx.lineTo(22, -120);
        ctx.fill();
    } else {
        ctx.beginPath();
        ctx.moveTo(-24, -125);
        ctx.lineTo(-20, -14);
        ctx.lineTo(-4, -14);
        ctx.lineTo(-6, -125);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(6, -125);
        ctx.lineTo(4, -14);
        ctx.lineTo(20, -14);
        ctx.lineTo(24, -125);
        ctx.fill();
    }

    // Torso / Jacket
    ctx.fillStyle = suit;
    ctx.beginPath();
    ctx.moveTo(-32, -210);
    ctx.quadraticCurveTo(-36, -170, -26, -120);
    ctx.lineTo(26, -120);
    ctx.quadraticCurveTo(36, -170, 32, -210);
    ctx.closePath();
    ctx.fill();

    // Jacket lapels
    ctx.fillStyle = darkenHex(suit, 25);
    ctx.beginPath();
    ctx.moveTo(-8, -210);
    ctx.lineTo(-14, -170);
    ctx.lineTo(-4, -165);
    ctx.lineTo(0, -195);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -210);
    ctx.lineTo(14, -170);
    ctx.lineTo(4, -165);
    ctx.lineTo(0, -195);
    ctx.closePath();
    ctx.fill();

    // Shirt underneath
    ctx.fillStyle = '#f0ece8';
    ctx.beginPath();
    ctx.moveTo(-6, -210);
    ctx.lineTo(-4, -160);
    ctx.lineTo(4, -160);
    ctx.lineTo(6, -210);
    ctx.closePath();
    ctx.fill();

    // Tie or necklace
    if (config.tieColor !== null && !isFemale) {
        ctx.fillStyle = tie;
        ctx.beginPath();
        ctx.moveTo(-3, -210);
        ctx.lineTo(-5, -165);
        ctx.lineTo(0, -155);
        ctx.lineTo(5, -165);
        ctx.lineTo(3, -210);
        ctx.closePath();
        ctx.fill();
    } else if (isFemale) {
        // Pearl necklace / accessory
        ctx.strokeStyle = '#c9a84c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, -215, 12, 0.3, Math.PI - 0.3);
        ctx.stroke();
        for (let a = 0.3; a < Math.PI - 0.2; a += 0.4) {
            ctx.fillStyle = '#f5e6cc';
            ctx.beginPath();
            ctx.arc(Math.cos(a)*12, -215 + Math.sin(a)*12, 2, 0, Math.PI*2);
            ctx.fill();
        }
    }

    // Arms
    ctx.fillStyle = suit;
    // Left arm
    ctx.beginPath();
    ctx.moveTo(-32, -210);
    ctx.quadraticCurveTo(-42, -180, -38, -130);
    ctx.lineTo(-30, -130);
    ctx.quadraticCurveTo(-34, -175, -26, -205);
    ctx.closePath();
    ctx.fill();
    // Right arm
    ctx.beginPath();
    ctx.moveTo(32, -210);
    ctx.quadraticCurveTo(42, -180, 38, -130);
    ctx.lineTo(30, -130);
    ctx.quadraticCurveTo(34, -175, 26, -205);
    ctx.closePath();
    ctx.fill();

    // Hands
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(-34, -125, 7, 8, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(34, -125, 7, 8, 0, 0, Math.PI*2); ctx.fill();

    // Neck
    ctx.fillStyle = skin;
    const neckW = isFemale ? 8 : 10;
    ctx.fillRect(-neckW, -230, neckW*2, 20);

    // Head
    ctx.fillStyle = skin;
    const headW = isFemale ? 28 : 30;
    const headH = isFemale ? 34 : 36;
    ctx.beginPath();
    ctx.ellipse(0, -258, headW, headH, 0, 0, Math.PI*2);
    ctx.fill();

    // Ears
    ctx.beginPath(); ctx.ellipse(-headW+2, -258, 5, 7, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headW-2, -258, 5, 7, 0, 0, Math.PI*2); ctx.fill();

    // Hair
    drawHair(ctx, config.hairStyle, hair, headW, headH, isFemale);

    // Face
    drawFace(ctx, expr, isFemale, skin);

    // Uniform decorations
    if (config.uniform) {
        ctx.fillStyle = '#c9a84c';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(-20, -200 + i*12, 8, 3);
        }
        // Stars on shoulder
        ctx.fillStyle = '#c9a84c';
        ctx.font = '10px serif';
        ctx.fillText('\u2605', -32, -205);
        ctx.fillText('\u2605', 26, -205);
    }

    ctx.restore();
}

function drawHair(ctx, style, color, headW, headH, isFemale) {
    ctx.fillStyle = color;
    const hs = typeof style === 'number' ? style : 0;

    switch(hs) {
        case 0: // Short
            ctx.beginPath();
            ctx.ellipse(0, -268, headW+3, headH-8, 0, Math.PI, Math.PI*2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(0, -278, headW-2, 14, 0, Math.PI, Math.PI*2);
            ctx.fill();
            break;
        case 1: // Medium
            ctx.beginPath();
            ctx.ellipse(0, -268, headW+4, headH-5, 0, Math.PI, Math.PI*2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(0, -278, headW, 16, 0, Math.PI, Math.PI*2);
            ctx.fill();
            // Side hair
            if (isFemale) {
                ctx.fillRect(-headW-3, -275, 8, 50);
                ctx.fillRect(headW-5, -275, 8, 50);
            }
            break;
        case 2: // Long
            ctx.beginPath();
            ctx.ellipse(0, -268, headW+5, headH-3, 0, Math.PI, Math.PI*2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(0, -280, headW+2, 18, 0, Math.PI, Math.PI*2);
            ctx.fill();
            // Long sides
            ctx.beginPath();
            ctx.moveTo(-headW-3, -280);
            ctx.quadraticCurveTo(-headW-6, -250, -headW-2, -210);
            ctx.lineTo(-headW+5, -210);
            ctx.lineTo(-headW+3, -275);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(headW+3, -280);
            ctx.quadraticCurveTo(headW+6, -250, headW+2, -210);
            ctx.lineTo(headW-5, -210);
            ctx.lineTo(headW-3, -275);
            ctx.fill();
            break;
        case 3: // Buzz/short crop
            ctx.beginPath();
            ctx.ellipse(0, -268, headW+2, headH-10, 0, Math.PI, Math.PI*2);
            ctx.fill();
            break;
        case 4: // Curly
            ctx.fillStyle = color;
            for (let a = Math.PI; a < Math.PI*2; a += 0.3) {
                const r = headW + 5 + Math.sin(a*5)*3;
                const x = Math.cos(a) * r;
                const y = -268 + Math.sin(a) * (headH-3);
                ctx.beginPath();
                ctx.arc(x, y, 8, 0, Math.PI*2);
                ctx.fill();
            }
            // Top curls
            for (let x = -headW+5; x < headW-5; x += 10) {
                ctx.beginPath();
                ctx.arc(x, -288, 8, 0, Math.PI*2);
                ctx.fill();
            }
            break;
    }
}

function drawFace(ctx, expr, isFemale, skin) {
    // Eyes
    const eyeY = -260;
    const eyeSpacing = 12;

    // Eye whites
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(-eyeSpacing, eyeY, 6, 4.5, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(eyeSpacing, eyeY, 6, 4.5, 0, 0, Math.PI*2); ctx.fill();

    // Irises
    ctx.fillStyle = '#3a2a1a';
    const irisR = 3;
    ctx.beginPath(); ctx.arc(-eyeSpacing, eyeY, irisR, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(eyeSpacing, eyeY, irisR, 0, Math.PI*2); ctx.fill();

    // Pupils
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-eyeSpacing, eyeY, 1.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(eyeSpacing, eyeY, 1.5, 0, Math.PI*2); ctx.fill();

    // Eye shine
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-eyeSpacing+1.5, eyeY-1, 1, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(eyeSpacing+1.5, eyeY-1, 1, 0, Math.PI*2); ctx.fill();

    // Eyebrows
    ctx.strokeStyle = darkenHex(skin, 60);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    let browL = 0, browR = 0;
    if (expr === 'angry') { browL = -3; browR = -3; }
    else if (expr === 'worried') { browL = 2; browR = 2; }
    else if (expr === 'surprised') { browL = 3; browR = 3; }

    ctx.beginPath();
    ctx.moveTo(-eyeSpacing-5, eyeY-8 - browL);
    ctx.lineTo(-eyeSpacing+5, eyeY-9 + browL);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(eyeSpacing-5, eyeY-9 + browR);
    ctx.lineTo(eyeSpacing+5, eyeY-8 - browR);
    ctx.stroke();

    // Nose
    ctx.strokeStyle = darkenHex(skin, 30);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, eyeY+5);
    ctx.lineTo(-2, eyeY+14);
    ctx.lineTo(2, eyeY+14);
    ctx.stroke();

    // Mouth
    const mouthY = -240;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    switch(expr) {
        case 'happy':
            ctx.strokeStyle = '#c0544a';
            ctx.beginPath();
            ctx.arc(0, mouthY-3, 8, 0.2, Math.PI-0.2);
            ctx.stroke();
            break;
        case 'angry':
            ctx.strokeStyle = '#aa4040';
            ctx.beginPath();
            ctx.moveTo(-7, mouthY+2);
            ctx.lineTo(0, mouthY);
            ctx.lineTo(7, mouthY+2);
            ctx.stroke();
            break;
        case 'worried':
            ctx.strokeStyle = '#aa6060';
            ctx.beginPath();
            ctx.arc(0, mouthY+6, 7, Math.PI+0.3, -0.3);
            ctx.stroke();
            break;
        case 'surprised':
            ctx.fillStyle = '#aa5050';
            ctx.beginPath();
            ctx.ellipse(0, mouthY, 5, 7, 0, 0, Math.PI*2);
            ctx.fill();
            break;
        case 'serious':
            ctx.strokeStyle = '#aa6060';
            ctx.beginPath();
            ctx.moveTo(-7, mouthY);
            ctx.lineTo(7, mouthY);
            ctx.stroke();
            break;
        default: // neutral
            ctx.strokeStyle = '#aa6060';
            ctx.beginPath();
            ctx.arc(0, mouthY-1, 6, 0.1, Math.PI-0.1);
            ctx.stroke();
    }

    // Eyelashes for female
    if (isFemale) {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-eyeSpacing-5, eyeY-2);
        ctx.lineTo(-eyeSpacing-7, eyeY-5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(eyeSpacing+5, eyeY-2);
        ctx.lineTo(eyeSpacing+7, eyeY-5);
        ctx.stroke();
    }
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.lineTo(x+w-r, y);
    ctx.quadraticCurveTo(x+w, y, x+w, y+r);
    ctx.lineTo(x+w, y+h-r);
    ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
    ctx.lineTo(x+r, y+h);
    ctx.quadraticCurveTo(x, y+h, x, y+h-r);
    ctx.lineTo(x, y+r);
    ctx.quadraticCurveTo(x, y, x+r, y);
    ctx.closePath();
}


// === BACKGROUND DRAWING ===
function drawBackground(type) {
    const w = G.canvasW, h = G.canvasH;
    ctx.save();

    switch(type) {
        case 'campaign_rally':
            // Sky gradient
            const skyGrad = ctx.createLinearGradient(0,0,0,h);
            skyGrad.addColorStop(0, '#0a1628');
            skyGrad.addColorStop(0.5, '#1a2a4a');
            skyGrad.addColorStop(1, '#2a1a3a');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0,0,w,h);
            // Stage lights
            for (let i = 0; i < 5; i++) {
                const lx = w * (0.1 + i * 0.2);
                const grad = ctx.createRadialGradient(lx, 0, 0, lx, 0, h*0.6);
                grad.addColorStop(0, 'rgba(255,220,150,0.12)');
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.fillRect(0,0,w,h);
            }
            // Podium
            ctx.fillStyle = '#3a2a1a';
            roundRect(ctx, w*0.35, h*0.55, w*0.3, h*0.15, 5);
            ctx.fill();
            ctx.fillStyle = '#c9a84c';
            roundRect(ctx, w*0.42, h*0.58, w*0.16, h*0.04, 3);
            ctx.fill();
            // Crowd silhouettes
            ctx.fillStyle = '#0a0a15';
            for (let i = 0; i < 30; i++) {
                const cx = w * (i/30) + Math.sin(i*3)*15;
                const cy = h * 0.82 + Math.sin(i*2)*8;
                ctx.beginPath();
                ctx.ellipse(cx, cy-12, 8, 10, 0, 0, Math.PI*2);
                ctx.fill();
                ctx.fillRect(cx-7, cy-2, 14, 30);
            }
            // Flags
            drawFlag(ctx, w*0.15, h*0.2, 60, 40);
            drawFlag(ctx, w*0.85, h*0.2, 60, 40);
            // Banner
            ctx.fillStyle = 'rgba(201,168,76,0.15)';
            ctx.fillRect(w*0.2, h*0.08, w*0.6, h*0.06);
            ctx.fillStyle = '#c9a84c';
            ctx.font = `bold ${Math.max(14,w*0.02)}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('CAMPAIGN RALLY', w*0.5, h*0.12);
            break;

        case 'debate_stage':
            const debateGrad = ctx.createLinearGradient(0,0,0,h);
            debateGrad.addColorStop(0, '#0a0a1a');
            debateGrad.addColorStop(1, '#1a1028');
            ctx.fillStyle = debateGrad;
            ctx.fillRect(0,0,w,h);
            // Stage floor
            ctx.fillStyle = '#1a1a2a';
            ctx.fillRect(0, h*0.7, w, h*0.3);
            ctx.strokeStyle = '#c9a84c33';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(0, h*0.7); ctx.lineTo(w, h*0.7); ctx.stroke();
            // Two podiums
            ctx.fillStyle = '#2a1a0a';
            roundRect(ctx, w*0.15, h*0.5, w*0.12, h*0.2, 4); ctx.fill();
            roundRect(ctx, w*0.73, h*0.5, w*0.12, h*0.2, 4); ctx.fill();
            // Spotlights
            for (let i of [0.2, 0.5, 0.8]) {
                const sg = ctx.createRadialGradient(w*i,0,0,w*i,0,h*0.7);
                sg.addColorStop(0,'rgba(255,255,200,0.08)');
                sg.addColorStop(1,'transparent');
                ctx.fillStyle = sg;
                ctx.fillRect(0,0,w,h);
            }
            // Audience
            ctx.fillStyle = '#0a0a12';
            for (let i = 0; i < 25; i++) {
                const cx = w*(i/25)+10;
                ctx.beginPath();
                ctx.ellipse(cx, h*0.88, 7, 9, 0, 0, Math.PI*2);
                ctx.fill();
            }
            break;

        case 'oval_office':
            const officeGrad = ctx.createLinearGradient(0,0,0,h);
            officeGrad.addColorStop(0, '#2a2215');
            officeGrad.addColorStop(1, '#1a1810');
            ctx.fillStyle = officeGrad;
            ctx.fillRect(0,0,w,h);
            // Floor
            ctx.fillStyle = '#1a1510';
            ctx.fillRect(0, h*0.65, w, h*0.35);
            // Carpet circle
            ctx.strokeStyle = '#c9a84c33';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(w*0.5, h*0.82, w*0.25, h*0.12, 0, 0, Math.PI*2);
            ctx.stroke();
            // Presidential seal hint
            ctx.fillStyle = '#c9a84c15';
            ctx.beginPath();
            ctx.ellipse(w*0.5, h*0.82, w*0.12, h*0.06, 0, 0, Math.PI*2);
            ctx.fill();
            // Desk
            ctx.fillStyle = '#3a2a15';
            roundRect(ctx, w*0.3, h*0.52, w*0.4, h*0.12, 5); ctx.fill();
            ctx.fillStyle = '#c9a84c44';
            roundRect(ctx, w*0.35, h*0.54, w*0.3, h*0.02, 2); ctx.fill();
            // Windows
            ctx.fillStyle = '#2a3a55';
            roundRect(ctx, w*0.1, h*0.1, w*0.15, h*0.35, 5); ctx.fill();
            roundRect(ctx, w*0.75, h*0.1, w*0.15, h*0.35, 5); ctx.fill();
            // Curtains
            ctx.fillStyle = '#8B6914';
            ctx.fillRect(w*0.08, h*0.08, w*0.04, h*0.4);
            ctx.fillRect(w*0.23, h*0.08, w*0.04, h*0.4);
            ctx.fillRect(w*0.73, h*0.08, w*0.04, h*0.4);
            ctx.fillRect(w*0.88, h*0.08, w*0.04, h*0.4);
            // Flags
            drawFlag(ctx, w*0.28, h*0.12, 40, 28);
            drawFlag(ctx, w*0.72, h*0.12, 40, 28);
            break;

        case 'press_room':
            const pressGrad = ctx.createLinearGradient(0,0,0,h);
            pressGrad.addColorStop(0, '#1a1a25');
            pressGrad.addColorStop(1, '#12121a');
            ctx.fillStyle = pressGrad;
            ctx.fillRect(0,0,w,h);
            // Back wall / blue curtain
            ctx.fillStyle = '#0a1a3a';
            ctx.fillRect(w*0.1, h*0.05, w*0.8, h*0.45);
            // Podium
            ctx.fillStyle = '#2a2a3a';
            roundRect(ctx, w*0.4, h*0.45, w*0.2, h*0.2, 5); ctx.fill();
            // Microphones
            ctx.strokeStyle = '#666';
            ctx.lineWidth = 2;
            for (let i of [-15, 0, 15]) {
                ctx.beginPath();
                ctx.moveTo(w*0.5+i, h*0.45);
                ctx.lineTo(w*0.5+i, h*0.38);
                ctx.stroke();
                ctx.fillStyle = '#333';
                ctx.beginPath();
                ctx.ellipse(w*0.5+i, h*0.37, 4, 6, 0, 0, Math.PI*2);
                ctx.fill();
            }
            // Reporter silhouettes
            ctx.fillStyle = '#0a0a12';
            for (let i = 0; i < 20; i++) {
                const cx = w*(0.05+i*0.045);
                ctx.beginPath();
                ctx.ellipse(cx, h*0.82, 8, 10, 0, 0, Math.PI*2);
                ctx.fill();
                ctx.fillRect(cx-6, h*0.82, 12, 25);
            }
            // White House logo area
            ctx.fillStyle = '#c9a84c22';
            ctx.beginPath();
            ctx.ellipse(w*0.5, h*0.25, 40, 40, 0, 0, Math.PI*2);
            ctx.fill();
            break;

        case 'situation_room':
            ctx.fillStyle = '#0a0a12';
            ctx.fillRect(0,0,w,h);
            // Dark room with screens
            ctx.fillStyle = '#0d1520';
            ctx.fillRect(0, h*0.65, w, h*0.35);
            // Large table
            ctx.fillStyle = '#1a1a28';
            ctx.beginPath();
            ctx.ellipse(w*0.5, h*0.75, w*0.35, h*0.1, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.strokeStyle = '#2a2a3a';
            ctx.lineWidth = 2;
            ctx.stroke();
            // Screens on wall
            ctx.fillStyle = '#0a2040';
            roundRect(ctx, w*0.05, h*0.08, w*0.25, h*0.3, 3); ctx.fill();
            roundRect(ctx, w*0.35, h*0.05, w*0.3, h*0.35, 3); ctx.fill();
            roundRect(ctx, w*0.7, h*0.08, w*0.25, h*0.3, 3); ctx.fill();
            // Screen glow
            ctx.fillStyle = '#1a3a6a';
            roundRect(ctx, w*0.36, h*0.06, w*0.28, h*0.33, 2); ctx.fill();
            // Map on main screen
            ctx.strokeStyle = '#3a6a9a';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                ctx.moveTo(w*0.38+i*w*0.03, h*0.1);
                ctx.lineTo(w*0.38+i*w*0.03, h*0.35);
            }
            ctx.stroke();
            // Red blinking dot
            ctx.fillStyle = '#ff3333';
            ctx.beginPath();
            ctx.arc(w*0.5, h*0.22, 4, 0, Math.PI*2);
            ctx.fill();
            break;

        case 'white_house':
            const whGrad = ctx.createLinearGradient(0,0,0,h);
            whGrad.addColorStop(0, '#1a2a4a');
            whGrad.addColorStop(0.4, '#2a3a5a');
            whGrad.addColorStop(1, '#1a3a2a');
            ctx.fillStyle = whGrad;
            ctx.fillRect(0,0,w,h);
            // Lawn
            ctx.fillStyle = '#1a3a1a';
            ctx.fillRect(0, h*0.65, w, h*0.35);
            // Building
            ctx.fillStyle = '#e8e0d0';
            ctx.fillRect(w*0.2, h*0.2, w*0.6, h*0.45);
            // Columns
            ctx.fillStyle = '#f0e8d8';
            for (let i = 0; i < 6; i++) {
                ctx.fillRect(w*(0.25+i*0.09), h*0.25, w*0.02, h*0.35);
            }
            // Portico
            ctx.fillStyle = '#f0e8d8';
            ctx.beginPath();
            ctx.moveTo(w*0.22, h*0.25);
            ctx.lineTo(w*0.5, h*0.12);
            ctx.lineTo(w*0.78, h*0.25);
            ctx.closePath();
            ctx.fill();
            // Door
            ctx.fillStyle = '#1a1a2a';
            roundRect(ctx, w*0.46, h*0.4, w*0.08, h*0.2, 3); ctx.fill();
            // Windows
            ctx.fillStyle = '#2a3a55';
            for (let row = 0; row < 2; row++) {
                for (let col = 0; col < 5; col++) {
                    if (col === 2 && row === 1) continue; // door position
                    roundRect(ctx, w*(0.26+col*0.09), h*(0.28+row*0.18), w*0.04, h*0.08, 2);
                    ctx.fill();
                }
            }
            // Fountain
            ctx.fillStyle = '#6a8aaa';
            ctx.beginPath();
            ctx.ellipse(w*0.5, h*0.8, 25, 10, 0, 0, Math.PI*2);
            ctx.fill();
            break;

        case 'congress':
            const congGrad = ctx.createLinearGradient(0,0,0,h);
            congGrad.addColorStop(0, '#1a1520');
            congGrad.addColorStop(1, '#0a0a12');
            ctx.fillStyle = congGrad;
            ctx.fillRect(0,0,w,h);
            // Semicircular seating
            ctx.strokeStyle = '#2a2a3a';
            ctx.lineWidth = 2;
            for (let r = 0; r < 5; r++) {
                ctx.beginPath();
                ctx.arc(w*0.5, h*0.9, h*(0.25+r*0.1), Math.PI, Math.PI*2);
                ctx.stroke();
                // Seat dots
                for (let a = Math.PI+0.2; a < Math.PI*2-0.2; a += 0.15) {
                    ctx.fillStyle = r % 2 === 0 ? '#1a1a4a' : '#4a1a1a';
                    const sx = w*0.5 + Math.cos(a)*h*(0.25+r*0.1);
                    const sy = h*0.9 + Math.sin(a)*h*(0.25+r*0.1);
                    ctx.beginPath();
                    ctx.arc(sx, sy, 3, 0, Math.PI*2);
                    ctx.fill();
                }
            }
            // Speaker podium
            ctx.fillStyle = '#3a2a15';
            roundRect(ctx, w*0.43, h*0.3, w*0.14, h*0.12, 4); ctx.fill();
            // Flags
            drawFlag(ctx, w*0.35, h*0.15, 35, 24);
            drawFlag(ctx, w*0.65, h*0.15, 35, 24);
            break;

        default: // Fallback
            const defGrad = ctx.createLinearGradient(0,0,0,h);
            defGrad.addColorStop(0, '#0a0a1a');
            defGrad.addColorStop(1, '#1a1020');
            ctx.fillStyle = defGrad;
            ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
}

function drawFlag(ctx, x, y, fw, fh) {
    // Pole
    ctx.fillStyle = '#c9a84c';
    ctx.fillRect(x-1, y, 3, fh*2.5);
    // Flag
    ctx.fillStyle = '#002868';
    ctx.fillRect(x+3, y+3, fw, fh);
    // Stripes
    const sh = fh / 7;
    for (let i = 0; i < 7; i++) {
        ctx.fillStyle = i%2 === 0 ? '#BF0A30' : '#fff';
        ctx.fillRect(x+3, y+3+i*sh, fw, sh);
    }
    // Blue canton
    ctx.fillStyle = '#002868';
    ctx.fillRect(x+3, y+3, fw*0.4, fh*0.57);
}

// === SPEECH BUBBLES ===
function drawSpeechBubble(ctx, x, y, text, maxW) {
    ctx.save();
    ctx.font = '14px Inter, sans-serif';
    const lines = wrapText(ctx, text, maxW - 20);
    const lineH = 18;
    const bh = lines.length * lineH + 16;
    const bw = maxW;
    const bx = x - bw/2;
    const by = y - bh - 15;

    // Bubble
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    roundRect(ctx, bx, by, bw, bh, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pointer triangle
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.moveTo(x-8, by+bh);
    ctx.lineTo(x, by+bh+12);
    ctx.lineTo(x+8, by+bh);
    ctx.closePath();
    ctx.fill();

    // Text
    ctx.fillStyle = '#1a1a2a';
    ctx.textAlign = 'left';
    lines.forEach((line, i) => {
        ctx.fillText(line, bx+10, by+16+i*lineH);
    });
    ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
        const test = current ? current + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth) {
            if (current) lines.push(current);
            current = word;
        } else {
            current = test;
        }
    }
    if (current) lines.push(current);
    return lines;
}


// === SCENE RENDERING ===
function renderScene() {
    if (G.screen !== 'game') return;
    const scene = G.currentScene;
    if (!scene) return;
    const w = G.canvasW, h = G.canvasH;

    ctx.clearRect(0, 0, w, h);
    drawBackground(scene.background);

    // Draw characters
    if (scene.characters) {
        const charCount = scene.characters.length;
        scene.characters.forEach((ch, i) => {
            const npc = ch.id === 'player' ? getPlayerConfig() : NPCS[ch.id];
            if (!npc) return;
            let cx, baseY;
            const scale = (h / 700) * (ch.scale || 0.9);
            baseY = h * 0.72;

            if (ch.position === 'left') { cx = w * 0.25; }
            else if (ch.position === 'right') { cx = w * 0.75; }
            else if (ch.position === 'center-left') { cx = w * 0.35; }
            else if (ch.position === 'center-right') { cx = w * 0.65; }
            else { cx = w * 0.5; }

            // Determine expression for this character
            const dlg = G.currentDialogue;
            let expr = 'neutral';
            if (dlg && dlg.speaker === ch.id && dlg.expression) {
                expr = dlg.expression;
            }

            drawCharacter(ctx, npc, cx, baseY, scale, expr);

            // Speech bubble for current speaker
            if (dlg && dlg.speaker === ch.id && G.typewriterText && dlg.speaker !== 'narrator') {
                const bubbleText = G.typewriterText.substring(0, G.typewriterIndex);
                if (bubbleText.length > 0) {
                    drawSpeechBubble(ctx, cx, baseY - 290 * scale, bubbleText, Math.min(220, w * 0.35));
                }
            }
        });
    }
}

function getPlayerConfig() {
    return {
        name: G.player.name,
        skinTone: G.player.skinTone,
        hairColor: G.player.hairColor,
        hairStyle: G.player.hairStyle,
        suitColor: G.player.suitColor,
        tieColor: TIE_COLORS[0],
        gender: G.player.gender
    };
}

// === DIALOGUE ENGINE ===
function startScene(chapterIdx, sceneIdx) {
    const chapter = STORY[chapterIdx];
    if (!chapter) { showEnding(); return; }
    const scene = chapter.scenes[sceneIdx];
    if (!scene) {
        // Move to next chapter
        G.chapter++;
        G.sceneIndex = 0;
        showChapterTitle(G.chapter);
        return;
    }

    G.currentScene = scene;
    G.dialogueIndex = 0;
    G.showingChoices = false;
    hideChoices();
    renderScene();
    advanceDialogue();
}

function advanceDialogue() {
    const scene = G.currentScene;
    if (!scene) return;

    // Find next dialogue entry
    if (G.dialogueIndex >= scene.dialogue.length) {
        // Scene complete, move to next
        G.sceneIndex++;
        setTimeout(() => {
            transition(() => startScene(G.chapter, G.sceneIndex));
        }, 300);
        return;
    }

    const entry = scene.dialogue[G.dialogueIndex];

    if (entry.type === 'choice') {
        G.showingChoices = true;
        showChoices(entry.choices);
        hideDialogue();
        return;
    }

    if (entry.type === 'news') {
        showNews(entry.text);
        G.dialogueIndex++;
        setTimeout(() => advanceDialogue(), 3000);
        return;
    }

    // Regular dialogue
    G.currentDialogue = entry;
    G.showingChoices = false;
    showDialogue(entry);
    renderScene();
}

function showDialogue(entry) {
    const box = document.getElementById('dialogueBox');
    const nameEl = document.getElementById('speakerName');
    const textEl = document.getElementById('dialogueText');
    const tapEl = document.getElementById('tapPrompt');

    box.classList.remove('hidden');
    document.getElementById('choicePanel').classList.add('hidden');

    // Get speaker name
    let name = '';
    if (entry.speaker === 'player') {
        name = G.player.name;
    } else if (entry.speaker === 'narrator') {
        name = '';
    } else if (NPCS[entry.speaker]) {
        name = NPCS[entry.speaker].name;
    } else {
        name = entry.speaker;
    }
    nameEl.textContent = name;
    nameEl.style.display = name ? 'block' : 'none';

    // Typewriter effect
    G.typewriterText = entry.text;
    G.typewriterIndex = 0;
    G.typewriterDone = false;
    G.waitingForTap = false;
    tapEl.style.display = 'none';
    textEl.textContent = '';

    clearInterval(G.typewriterTimer);
    G.typewriterTimer = setInterval(() => {
        G.typewriterIndex++;
        textEl.textContent = G.typewriterText.substring(0, G.typewriterIndex);
        renderScene(); // Update speech bubble
        if (G.typewriterIndex >= G.typewriterText.length) {
            clearInterval(G.typewriterTimer);
            G.typewriterDone = true;
            G.waitingForTap = true;
            tapEl.style.display = 'block';
        }
    }, 30);
}

function hideDialogue() {
    document.getElementById('dialogueBox').classList.add('hidden');
    clearInterval(G.typewriterTimer);
}

function handleDialogueTap() {
    if (G.showingChoices) return;

    if (!G.typewriterDone) {
        // Skip to end of typewriter
        clearInterval(G.typewriterTimer);
        G.typewriterIndex = G.typewriterText.length;
        document.getElementById('dialogueText').textContent = G.typewriterText;
        G.typewriterDone = true;
        G.waitingForTap = true;
        document.getElementById('tapPrompt').style.display = 'block';
        renderScene();
        return;
    }

    if (G.waitingForTap) {
        G.waitingForTap = false;
        G.dialogueIndex++;
        advanceDialogue();
    }
}

// === CHOICES ===
function showChoices(choices) {
    const panel = document.getElementById('choicePanel');
    const container = document.getElementById('choicesContainer');
    panel.classList.remove('hidden');

    container.innerHTML = '';
    choices.forEach((choice, i) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn' + (choice.premium ? ' premium' : '');

        let html = `<span class="choice-text">${choice.text}</span>`;
        if (choice.gems) {
            html += `<span class="choice-gem">💎 ${choice.gems}</span>`;
        }
        btn.innerHTML = html;

        btn.addEventListener('click', () => handleChoice(i, choices));
        btn.addEventListener('touchend', (e) => { e.preventDefault(); handleChoice(i, choices); });
        container.appendChild(btn);
    });
}

function hideChoices() {
    document.getElementById('choicePanel').classList.add('hidden');
}

function handleChoice(index, choices) {
    if (!G.showingChoices) return; // prevent double-tap
    const choice = choices[index];

    // Check gems
    if (choice.gems && G.gems < choice.gems) {
        openGemStore();
        return;
    }

    // Deduct gems
    if (choice.gems) {
        G.gems -= choice.gems;
    }

    // Apply effects
    if (choice.effects) {
        for (const [stat, val] of Object.entries(choice.effects)) {
            if (G.stats[stat] !== undefined) {
                G.stats[stat] = clamp(G.stats[stat] + val, 0, 100);
            }
        }
    }

    // Store choice
    G.choices[`ch${G.chapter}_sc${G.sceneIndex}_${G.dialogueIndex}`] = index;

    // Special choice handling
    if (choice.setVP) {
        G.vpChoice = choice.setVP;
    }
    if (choice.setParty) {
        G.player.party = choice.setParty;
    }

    // Haptic feedback for mobile
    if (navigator.vibrate) navigator.vibrate(15);

    // Hide choices and continue
    G.showingChoices = false;
    hideChoices();
    G.dialogueIndex++;

    // Show choice consequence as news if significant
    if (choice.newsFlash) {
        showNews(choice.newsFlash);
        setTimeout(() => advanceDialogue(), 2500);
    } else {
        advanceDialogue();
    }

    updateStatsUI();
}


// === UI UPDATES ===
function updateStatsUI() {
    document.getElementById('barApproval').style.width = G.stats.approval + '%';
    document.getElementById('valApproval').textContent = G.stats.approval + '%';
    document.getElementById('barEconomy').style.width = G.stats.economy + '%';
    document.getElementById('valEconomy').textContent = G.stats.economy;
    document.getElementById('gemCount').textContent = G.gems;
    document.getElementById('chapterIndicator').textContent = 'Chapter ' + (G.chapter + 1);

    // Color the approval bar based on value
    const bar = document.getElementById('barApproval');
    if (G.stats.approval >= 60) bar.style.background = 'linear-gradient(90deg, #4caf50, #8bc34a)';
    else if (G.stats.approval >= 40) bar.style.background = 'linear-gradient(90deg, #c9a84c, #e6c35c)';
    else bar.style.background = 'linear-gradient(90deg, #e53935, #ef5350)';
}

function showStatsBar() {
    document.getElementById('statsBar').classList.remove('hidden');
}
function hideStatsBar() {
    document.getElementById('statsBar').classList.add('hidden');
}

// === NEWS SYSTEM ===
function showNews(text) {
    const ticker = document.getElementById('newsTicker');
    document.getElementById('newsText').textContent = text;
    ticker.classList.remove('hidden');
    ticker.style.animation = 'none';
    ticker.offsetHeight; // reflow
    ticker.style.animation = 'slideDown 0.5s ease-out';
    setTimeout(() => ticker.classList.add('hidden'), 3500);
}

// === TRANSITIONS ===
function transition(callback) {
    if (G.transitioning) return;
    G.transitioning = true;
    const overlay = document.getElementById('transitionOverlay');
    overlay.classList.add('active');
    setTimeout(() => {
        callback();
        setTimeout(() => {
            overlay.classList.remove('active');
            G.transitioning = false;
        }, 400);
    }, 500);
}

function showChapterTitle(chapterIdx) {
    const chapter = STORY[chapterIdx];
    if (!chapter) { showEnding(); return; }

    const overlay = document.getElementById('chapterOverlay');
    document.getElementById('chapterNum').textContent = `CHAPTER ${chapterIdx + 1}`;
    document.getElementById('chapterTitle').textContent = chapter.title;
    overlay.classList.remove('visible');
    overlay.offsetHeight; // force reflow
    overlay.classList.add('visible');

    setTimeout(() => {
        overlay.classList.remove('visible');
        startScene(chapterIdx, 0);
    }, 3000);
}

// === CHARACTER CREATOR ===
function updateCreatorPreview() {
    const cc = document.getElementById('creatorCanvas');
    const cctx = cc.getContext('2d');
    const cw = 300, ch = 500;
    cc.width = cw * dpr;
    cc.height = ch * dpr;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background
    const grad = cctx.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, '#1a1a30');
    grad.addColorStop(1, '#0d0d20');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, cw, ch);

    // Floor
    cctx.fillStyle = '#151525';
    cctx.fillRect(0, ch*0.75, cw, ch*0.25);

    drawCharacter(cctx, getPlayerConfig(), cw/2, ch*0.85, 1.1, 'happy');
}

window.setCreatorOption = function(key, val, btn) {
    G.player[key] = val;

    // Update button active states
    const row = btn.parentElement;
    row.querySelectorAll('.opt-btn, .color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    updateCreatorPreview();
};

window.finishCreator = function() {
    G.player.name = document.getElementById('playerName').value.trim() || 'Alex';
    G.screen = 'party';
    showPartySelection(); // replaces content in-place, no flash
};

// === PARTY SELECTION ===
function showPartySelection() {
    // Create party selection overlay
    const screen = document.getElementById('creatorScreen');
    screen.classList.add('active');

    const panel = document.querySelector('.creator-panel');
    panel.innerHTML = `
        <h2>CHOOSE YOUR PARTY</h2>
        <p style="text-align:center;color:#8a8a9a;margin-bottom:20px;font-size:14px">
            Your party shapes your political journey and how the nation perceives you.
        </p>
        <div class="party-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;max-height:65vh;overflow-y:auto;padding:5px">
            ${PARTIES.map(p => `
                <button class="party-btn" onclick="selectParty('${p.id}')"
                    style="background:${p.color}15;border:2px solid ${p.color}44;border-radius:12px;
                    padding:15px 10px;cursor:pointer;transition:all 0.3s;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px">
                    <div style="width:40px;height:40px;border-radius:50%;background:${p.color};display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;font-size:14px">${p.icon}</div>
                    <div style="font-size:12px;font-weight:700;color:#e8e6e3;letter-spacing:0.5px">${p.name}</div>
                    <div style="font-size:10px;color:#8a8a9a;line-height:1.3">${p.desc}</div>
                </button>
            `).join('')}
        </div>
    `;
}

window.selectParty = function(partyId) {
    G.player.party = partyId;
    const party = PARTIES.find(p => p.id === partyId);

    // Haptic
    if (navigator.vibrate) navigator.vibrate(20);

    document.getElementById('creatorScreen').classList.remove('active');
    G.screen = 'game';
    showStatsBar();
    updateStatsUI();

    // Start stats based on party
    if (partyId === 'democrat') { G.stats.approval = 48; G.stats.partyUnity = 55; }
    else if (partyId === 'republican') { G.stats.approval = 47; G.stats.partyUnity = 55; }
    else if (partyId === 'libertarian') { G.stats.approval = 35; G.stats.economy = 55; }
    else if (partyId === 'green') { G.stats.approval = 30; G.stats.international = 55; }
    else if (partyId === 'independent') { G.stats.approval = 40; G.stats.partyUnity = 30; }
    else { G.stats.approval = 33; G.stats.partyUnity = 45; }

    updateStatsUI();
    showChapterTitle(0);
};

// === GEM STORE ===
window.openGemStore = function() {
    document.getElementById('gemStore').classList.remove('hidden');
};
window.closeGemStore = function() {
    document.getElementById('gemStore').classList.add('hidden');
};
window.buyGems = function(amount) {
    // Demo mode - give free gems
    G.gems += amount;
    updateStatsUI();
    if (navigator.vibrate) navigator.vibrate([15, 50, 15]);
    closeGemStore();
};

// === STATS MODAL ===
window.openStatsModal = function() {
    const modal = document.getElementById('statsModal');
    const container = document.getElementById('detailStats');
    const statNames = {
        approval: { label:'Approval Rating', color:'#c9a84c', icon:'👤' },
        economy: { label:'Economy', color:'#4caf50', icon:'📈' },
        military: { label:'Military Strength', color:'#f44336', icon:'🎖️' },
        international: { label:'International Relations', color:'#2196f3', icon:'🌍' },
        partyUnity: { label:'Party Unity', color:'#9c27b0', icon:'🤝' }
    };

    container.innerHTML = Object.entries(G.stats).map(([key, val]) => {
        const s = statNames[key];
        return `<div class="detail-stat-row">
            <span style="font-size:18px">${s.icon}</span>
            <span class="stat-name">${s.label}</span>
            <div class="detail-stat-bar">
                <div class="detail-stat-fill" style="width:${val}%;background:${s.color}"></div>
            </div>
            <span class="stat-value">${val}</span>
        </div>`;
    }).join('');

    // Add party info
    const party = PARTIES.find(p => p.id === G.player.party);
    if (party) {
        container.innerHTML += `<div class="detail-stat-row" style="margin-top:10px;border-top:1px solid #ffffff15;padding-top:15px">
            <span style="font-size:18px;width:24px;height:24px;border-radius:50%;background:${party.color};display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;font-size:10px">${party.icon}</span>
            <span class="stat-name">${party.name}</span>
        </div>`;
    }

    modal.classList.remove('hidden');
};
window.closeStatsModal = function() {
    document.getElementById('statsModal').classList.add('hidden');
};


// === STORY CONTENT ===
const STORY = [
    // ===== CHAPTER 1: THE CAMPAIGN TRAIL =====
    {
        title: 'The Campaign Trail',
        scenes: [
            // Scene 1: The Announcement
            {
                background: 'campaign_rally',
                characters: [
                    { id:'jordan', position:'left' },
                    { id:'player', position:'right' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"Big day. The press is already gathering out there. You ready for this?", expression:'serious' },
                    { speaker:'player', text:"As ready as I'll ever be.", expression:'serious' },
                    { speaker:'jordan', text:"Remember — your opening statement sets the tone for the entire campaign. The nation is watching.", expression:'serious' },
                    { speaker:'narrator', text:"The crowd buzzes with anticipation. Camera flashes light up the venue as you approach the podium." },
                    { speaker:'player', text:"My fellow Americans... I stand before you today not as a politician, but as a citizen who believes we can do better.", expression:'serious' },
                    { speaker:'narrator', text:"The crowd falls silent, hanging on your every word. This is your moment to define what your campaign stands for." },
                    { type:'choice', choices:[
                        { text:'"Our economy needs bold, transformative reform. Every family deserves a fair shot."', effects:{ economy:5, approval:3 }, newsFlash:'BREAKING: New candidate promises economic revolution' },
                        { text:'"We must unite as one nation. Together, there is nothing we cannot overcome."', effects:{ partyUnity:5, approval:5 }, newsFlash:'BREAKING: Unity candidate enters the race' },
                        { text:'"I will fight for every single one of you — no matter who you are or where you come from."', gems:15, premium:true, effects:{ approval:10, economy:3, partyUnity:3 }, newsFlash:'BREAKING: Electrifying speech launches historic campaign' }
                    ]},
                    { speaker:'jordan', text:"The crowd is going wild! That was incredible!", expression:'happy' },
                    { speaker:'narrator', text:"Your phone explodes with notifications. The campaign has officially begun." },
                    { speaker:'jordan', text:"Now comes the hard part. We need to choose your running mate. I've got three strong candidates.", expression:'serious' }
                ]
            },
            // Scene 2: Choosing a Running Mate
            {
                background: 'oval_office',
                characters: [
                    { id:'player', position:'right' },
                    { id:'jordan', position:'left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"Let me walk you through the VP candidates. Each brings something different to the ticket.", expression:'neutral' },
                    { speaker:'jordan', text:"First: Senator Patricia Hayes. 30 years in the Senate. She knows everyone in Washington and commands respect internationally.", expression:'serious' },
                    { speaker:'jordan', text:"Second: Governor Marcus Chen. He's young, charismatic, and wildly popular. His state's economy is booming under his watch.", expression:'happy' },
                    { speaker:'jordan', text:"Third: Dr. Sarah Williams. Former military intelligence, then Secretary of Defense. Tough as nails, incredible strategic mind.", expression:'serious' },
                    { speaker:'narrator', text:"This decision will shape your entire presidency. Choose wisely." },
                    { type:'choice', choices:[
                        { text:'Senator Patricia Hayes — Experience & diplomacy', effects:{ international:5, partyUnity:5 }, setVP:'hayes', newsFlash:'BREAKING: Veteran senator chosen as running mate' },
                        { text:'Governor Marcus Chen — Charisma & economic strength', effects:{ approval:5, economy:5 }, setVP:'chen', newsFlash:'BREAKING: Popular governor joins presidential ticket' },
                        { text:'Dr. Sarah Williams — Military & strategic brilliance', gems:20, premium:true, effects:{ military:8, international:5, approval:3 }, setVP:'williams', newsFlash:'BREAKING: Defense expert tapped as VP — a historic pick' }
                    ]},
                    { speaker:'jordan', text:"Great choice. The press is going to love this. Let's prep for the debate.", expression:'happy' },
                    { speaker:'narrator', text:"The campaign gains momentum. Yard signs appear across the country. Your poll numbers climb." }
                ]
            },
            // Scene 3: The First Debate
            {
                background: 'debate_stage',
                characters: [
                    { id:'player', position:'left' },
                    { id:'crawford', position:'right' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"The debate stage is set. 80 million Americans are watching. Your opponent, James Crawford, is already at his podium." },
                    { speaker:'crawford', text:"Well, well. The fresh face finally shows up. Let's see if you can handle the big leagues.", expression:'happy' },
                    { speaker:'player', text:"I'm here to talk about the issues, James. Not trade insults.", expression:'serious' },
                    { speaker:'crawford', text:"The issues? Your so-called 'plan' would bankrupt this country! You have zero experience!", expression:'angry' },
                    { speaker:'narrator', text:"The audience gasps. Crawford is going on the attack early. How do you respond?" },
                    { type:'choice', choices:[
                        { text:'Stay calm and factual: "Let me address that with actual numbers..."', effects:{ approval:3, partyUnity:2, economy:2 } },
                        { text:'Fire back: "The only thing bankrupt here is your outdated thinking!"', effects:{ approval:5, partyUnity:-3 }, newsFlash:'Heated exchange at debate draws mixed reactions' },
                        { text:'Devastating comeback that leaves Crawford speechless', gems:15, premium:true, effects:{ approval:10, partyUnity:2 }, newsFlash:'VIRAL: Debate moment breaks the internet' }
                    ]},
                    { speaker:'crawford', text:"This... this isn't over.", expression:'angry' },
                    { speaker:'narrator', text:"The moderator moves on, but the damage is done. The post-debate polls will tell the story." },
                    { type:'news', text:'Snap polls show momentum shifting after debate performance' }
                ]
            },
            // Scene 4: Campaign Crisis
            {
                background: 'press_room',
                characters: [
                    { id:'jordan', position:'left' },
                    { id:'player', position:'right' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"We have a problem. A big one.", expression:'worried' },
                    { speaker:'player', text:"What happened?", expression:'worried' },
                    { speaker:'jordan', text:"Someone leaked old emails from your time as a local official. They're being taken out of context, but it looks bad.", expression:'worried' },
                    { speaker:'jordan', text:"Crawford's team is already running ads. The media is in a frenzy.", expression:'angry' },
                    { speaker:'narrator', text:"Your phone won't stop buzzing. Cable news has it on every channel. Your approval numbers are dropping by the hour." },
                    { speaker:'player', text:"How bad is it?", expression:'worried' },
                    { speaker:'jordan', text:"Bad enough that we need to respond. Today. Right now.", expression:'serious' },
                    { type:'choice', choices:[
                        { text:'Full transparency: Hold a press conference, release everything', effects:{ approval:5, economy:-2, partyUnity:3 }, newsFlash:'Candidate holds transparent press conference, releases all documents' },
                        { text:'Deny and redirect: "This is a desperate smear from a losing campaign"', effects:{ approval:-3, partyUnity:5 }, newsFlash:'Campaign denies allegations, calls them political attacks' },
                        { text:'Turn it into an advantage with a powerful personal video', gems:20, premium:true, effects:{ approval:8, partyUnity:5 }, newsFlash:'VIRAL: Candidate\'s personal video response wins hearts across the nation' }
                    ]},
                    { speaker:'narrator', text:"The crisis passes, but its impact on your campaign remains to be seen." }
                ]
            },
            // Scene 5: Election Night
            {
                background: 'campaign_rally',
                characters: [
                    { id:'player', position:'center-right' },
                    { id:'jordan', position:'center-left' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"Election night. The entire country holds its breath as results pour in from coast to coast." },
                    { speaker:'jordan', text:"Early returns are coming in. It's going to be close.", expression:'worried' },
                    { speaker:'narrator', text:"State after state is called. The electoral map shifts back and forth like a pendulum." },
                    { speaker:'jordan', text:"We just won Pennsylvania! And Michigan is leaning our way!", expression:'happy' },
                    { speaker:'narrator', text:"The crowd erupts. Confetti falls from the ceiling. The networks begin making their projections." },
                    { speaker:'jordan', text:"It's official... YOU DID IT! You're going to be the next President of the United States!", expression:'happy' },
                    { speaker:'narrator', text:"The weight of the moment hits you. 330 million people are now counting on you. Time for your victory speech." },
                    { type:'choice', choices:[
                        { text:'"I am humbled. Now the real work begins — together."', effects:{ partyUnity:5, international:3, approval:3 } },
                        { text:'"This is just the beginning. We will transform this nation!"', effects:{ economy:3, approval:5, military:2 } },
                        { text:'Deliver a historic, once-in-a-generation victory speech', gems:10, premium:true, effects:{ approval:5, partyUnity:3, international:3, economy:2 }, newsFlash:'HISTORIC: President-elect delivers speech for the ages' }
                    ]},
                    { speaker:'narrator', text:"The celebration continues deep into the night. But tomorrow, the weight of the presidency awaits." }
                ]
            }
        ]
    },

    // ===== CHAPTER 2: TAKING OFFICE =====
    {
        title: 'Taking Office',
        scenes: [
            // Scene 1: Inauguration
            {
                background: 'white_house',
                characters: [
                    { id:'player', position:'center' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"January 20th. The steps of the Capitol building. The cold winter air carries the hopes of a nation." },
                    { speaker:'narrator', text:"Hundreds of thousands gather on the National Mall. Billions more watch around the world." },
                    { speaker:'narrator', text:"The Chief Justice approaches with the Bible. Your hand rises. This is the moment everything changes." },
                    { speaker:'player', text:"I do solemnly swear that I will faithfully execute the Office of President of the United States...", expression:'serious' },
                    { speaker:'narrator', text:"You are now the President. The crowd roars. It's time for your inaugural address." },
                    { type:'choice', choices:[
                        { text:'Focus on economic prosperity and jobs for every American', effects:{ economy:5, approval:3 }, newsFlash:'New president puts economy front and center in inaugural address' },
                        { text:'Focus on national security and protecting the homeland', effects:{ military:5, approval:3 }, newsFlash:'President vows to keep America safe in inaugural speech' },
                        { text:'Deliver a soaring vision of global American leadership', gems:15, premium:true, effects:{ international:8, approval:5 }, newsFlash:'HISTORIC: Inaugural address draws comparisons to JFK and Reagan' }
                    ]},
                    { speaker:'narrator', text:"The transition of power is complete. Marine One awaits to fly you to the White House." },
                    { speaker:'narrator', text:"As the helicopter lifts off, you look down at Washington. This city — this country — is now your responsibility." }
                ]
            },
            // Scene 2: First Cabinet Meeting
            {
                background: 'oval_office',
                characters: [
                    { id:'player', position:'right' },
                    { id:'jordan', position:'left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"Good morning, Mr. President. Your first full day in office. How does it feel?", expression:'happy' },
                    { speaker:'player', text:"Ask me again in four years.", expression:'neutral' },
                    { speaker:'jordan', text:"Fair enough. We need to fill your cabinet. The most critical appointment right now is Secretary of State.", expression:'serious' },
                    { speaker:'jordan', text:"This person will be the face of American foreign policy around the world.", expression:'serious' },
                    { speaker:'narrator', text:"Your chief of staff presents the files of three candidates, each with a very different approach to the world stage." },
                    { type:'choice', choices:[
                        { text:'Experienced diplomat: "We need someone who knows every world leader by name"', effects:{ international:8, military:-2 } },
                        { text:'Business mogul: "Trade deals and economic leverage are the future of diplomacy"', effects:{ economy:8, international:-2 } },
                        { text:'Appoint both in expanded roles — a bold restructuring', gems:20, premium:true, effects:{ international:5, economy:5, approval:3 }, newsFlash:'President announces historic cabinet restructuring' }
                    ]},
                    { speaker:'jordan', text:"Done. Now, about your first hundred days — we need a signature initiative.", expression:'serious' },
                    { speaker:'player', text:"Let's get to work.", expression:'serious' }
                ]
            },
            // Scene 3: Economic Crisis
            {
                background: 'situation_room',
                characters: [
                    { id:'player', position:'right' },
                    { id:'jordan', position:'left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"Mr. President, we have a situation. The stock market dropped 800 points this morning.", expression:'worried' },
                    { speaker:'player', text:"What's causing it?", expression:'worried' },
                    { speaker:'jordan', text:"A major bank is on the verge of collapse. If it goes under, it could trigger a chain reaction.", expression:'worried' },
                    { speaker:'jordan', text:"Your economic team is split. Half want a massive stimulus package. The other half say we need fiscal discipline.", expression:'serious' },
                    { speaker:'narrator', text:"Wall Street is in panic. Main Street is watching. Your decision could define your presidency." },
                    { type:'choice', choices:[
                        { text:'Stimulus package: Inject money into the economy, save the bank', effects:{ economy:8, approval:3, partyUnity:-3 }, newsFlash:'President announces emergency economic stimulus' },
                        { text:'Fiscal discipline: Let the market correct itself, tighten spending', effects:{ economy:3, approval:-3, partyUnity:5 }, newsFlash:'President takes disciplined approach to economic downturn' },
                        { text:'Innovative hybrid: Targeted rescue + new regulations to prevent future crises', gems:25, premium:true, effects:{ economy:10, approval:5 }, newsFlash:'President unveils groundbreaking economic plan praised by both sides' }
                    ]},
                    { speaker:'narrator', text:"The markets stabilize — for now. But the economy remains fragile, and the nation is watching your every move." },
                    { type:'news', text:'Economic indicators show mixed signals as new policies take effect' }
                ]
            },
            // Scene 4: Press Conference
            {
                background: 'press_room',
                characters: [
                    { id:'player', position:'center-right' },
                    { id:'morrison', position:'center-left' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"The White House press briefing room. Every seat is taken. Cameras are rolling." },
                    { speaker:'morrison', text:"Mr. President, thank you for taking questions. The American people want to know — are we headed for a recession?", expression:'serious' },
                    { speaker:'player', text:"Diana, I appreciate the question.", expression:'serious' },
                    { speaker:'narrator', text:"The room falls silent. Every word you say will be parsed, analyzed, and broadcast worldwide." },
                    { type:'choice', choices:[
                        { text:'"The economy is stabilizing. Our policies are working, and the data supports that."', effects:{ approval:3, economy:2 } },
                        { text:'"I won\'t sugarcoat it — we face challenges. But I believe in the resilience of the American people."', effects:{ approval:5, partyUnity:-2 } },
                        { text:'Win over the press corps with charm, honesty, and a touch of humor', gems:15, premium:true, effects:{ approval:8, partyUnity:2 }, newsFlash:'President wins over skeptical press corps in masterful press conference' }
                    ]},
                    { speaker:'morrison', text:"Follow-up, Mr. President: there are reports of growing tensions with Russia. Can you comment?", expression:'serious' },
                    { speaker:'player', text:"We are monitoring the situation closely. America's commitment to our allies is unwavering.", expression:'serious' },
                    { speaker:'narrator', text:"The press conference ends. Your performance will dominate the news cycle for the next 48 hours." }
                ]
            },
            // Scene 5: Congressional Standoff
            {
                background: 'congress',
                characters: [
                    { id:'player', position:'right' },
                    { id:'crawford', position:'left' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"Capitol Hill. Your signature bill — the cornerstone of your agenda — is being blocked in Congress." },
                    { speaker:'crawford', text:"You don't have the votes, Mr. President. My caucus won't budge.", expression:'happy' },
                    { speaker:'player', text:"James, this bill helps your constituents too. Can't we find common ground?", expression:'serious' },
                    { speaker:'crawford', text:"Common ground? You want my support, you'll have to give up something big.", expression:'serious' },
                    { speaker:'narrator', text:"The future of your legislative agenda hangs in the balance. Every president faces this moment — what kind of leader will you be?" },
                    { type:'choice', choices:[
                        { text:'Compromise: Give up some provisions to get bipartisan support', effects:{ partyUnity:-5, approval:5, economy:3 }, newsFlash:'President brokers bipartisan deal on landmark bill' },
                        { text:'Hold firm: Rally your party and push the bill through without opposition support', effects:{ partyUnity:5, approval:-3, economy:2 }, newsFlash:'President forces bill through on party-line vote amid controversy' },
                        { text:'Executive order: Bypass Congress entirely with bold executive action', gems:20, premium:true, effects:{ approval:3, economy:5, partyUnity:-5, military:2 }, newsFlash:'BOLD MOVE: President signs sweeping executive order, bypasses Congress' }
                    ]},
                    { speaker:'narrator', text:"The political landscape shifts. Your decision sends shockwaves through Washington and beyond." }
                ]
            }
        ]
    },

    // ===== CHAPTER 3: STORM CLOUDS =====
    {
        title: 'Storm Clouds',
        scenes: [
            // Scene 1: International Crisis
            {
                background: 'situation_room',
                characters: [
                    { id:'player', position:'center-right' },
                    { id:'nash', position:'center-left' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"3:00 AM. The phone beside your bed rings. The Situation Room is requesting your immediate presence." },
                    { speaker:'nash', text:"Mr. President, President Volkov has moved military forces to the border of our ally, Estoria. Satellite imagery confirms armor and artillery.", expression:'serious' },
                    { speaker:'player', text:"How many troops?", expression:'worried' },
                    { speaker:'nash', text:"Sixty thousand. And they're not there for exercises. Our intelligence suggests an invasion could begin within 72 hours.", expression:'serious' },
                    { speaker:'narrator', text:"The room is tense. Generals and advisors line the table, all eyes on you. The world is about to change, and your response will be studied for generations." },
                    { speaker:'nash', text:"Mr. President, what are your orders?", expression:'serious' },
                    { type:'choice', choices:[
                        { text:'Diplomatic solution: Open direct communication with Volkov, propose emergency summit', effects:{ international:8, military:-3, approval:3 }, newsFlash:'President reaches out to Volkov amid growing crisis' },
                        { text:'Show of force: Deploy carrier strike group and put NATO allies on high alert', effects:{ military:8, international:-5, approval:2 }, newsFlash:'US deploys military assets as tensions escalate' },
                        { text:'Covert operation: Special forces to secure key positions while negotiating publicly', gems:25, premium:true, effects:{ military:5, international:3, approval:5 }, newsFlash:'Sources report complex multi-track diplomatic and military response' }
                    ]},
                    { speaker:'narrator', text:"The gears of the most powerful military and diplomatic machine on earth begin to turn." },
                    { type:'news', text:'Global markets tumble as international tensions reach boiling point' }
                ]
            },
            // Scene 2: Domestic Unrest
            {
                background: 'press_room',
                characters: [
                    { id:'player', position:'right' },
                    { id:'vasquez', position:'left' }
                ],
                dialogue: [
                    { speaker:'vasquez', text:"Mr. President, we have a domestic situation developing. Major protests have broken out in six cities.", expression:'worried' },
                    { speaker:'player', text:"What are they protesting?", expression:'worried' },
                    { speaker:'vasquez', text:"Rising cost of living, the international crisis... people are scared and angry. Some protests have turned violent.", expression:'worried' },
                    { speaker:'narrator', text:"Footage plays on every network: thousands in the streets, burning cars, riot police, tear gas. The nation is fracturing." },
                    { speaker:'vasquez', text:"The governors are calling for federal help. What do we tell them?", expression:'serious' },
                    { type:'choice', choices:[
                        { text:'Address their concerns: Propose emergency relief and meet with protest leaders', effects:{ approval:5, economy:-3, partyUnity:-2 }, newsFlash:'President announces emergency relief package, meets with protest organizers' },
                        { text:'Restore order: Deploy National Guard, enforce curfews, protect property', effects:{ approval:-5, partyUnity:5, military:3 }, newsFlash:'President deploys National Guard to restore order in cities' },
                        { text:'Walk into the crowd: Meet protesters face-to-face in a bold, risky move', gems:20, premium:true, effects:{ approval:10, partyUnity:-3 }, newsFlash:'UNPRECEDENTED: President walks among protesters, tensions ease' }
                    ]},
                    { speaker:'narrator', text:"The situation slowly stabilizes, but the underlying tensions remain. Your approval rating swings wildly." }
                ]
            },
            // Scene 3: The Leak
            {
                background: 'oval_office',
                characters: [
                    { id:'player', position:'right' },
                    { id:'jordan', position:'left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"We've got a mole.", expression:'angry' },
                    { speaker:'player', text:"What?", expression:'surprised' },
                    { speaker:'jordan', text:"Classified details from the Situation Room meetings were leaked to the press. Someone in your inner circle is talking.", expression:'angry' },
                    { speaker:'jordan', text:"If this gets worse, it could compromise our military operations and destroy trust with our allies.", expression:'worried' },
                    { speaker:'narrator', text:"This is the kind of crisis that can destroy a presidency from within. Trust is broken. Someone close to you has betrayed you." },
                    { type:'choice', choices:[
                        { text:'Full investigation: FBI involvement, lie detector tests for all senior staff', effects:{ partyUnity:-5, approval:5, international:3 }, newsFlash:'White House launches investigation into classified leaks' },
                        { text:'Damage control: Quietly find the source, manage the story, limit exposure', effects:{ approval:-3, partyUnity:3 }, newsFlash:'Administration downplays reports of internal security breach' },
                        { text:'Turn it into reform: Use the crisis to overhaul national security protocols', gems:25, premium:true, effects:{ approval:8, international:5, military:3 }, newsFlash:'President announces sweeping security reforms in wake of leaks' }
                    ]},
                    { speaker:'narrator', text:"The investigation continues behind the scenes, but the damage to your inner circle's trust may be permanent." }
                ]
            },
            // Scene 4: Address to the Nation
            {
                background: 'oval_office',
                characters: [
                    { id:'player', position:'center' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"The Oval Office. Three cameras, a teleprompter, and 330 million Americans waiting to hear from their president." },
                    { speaker:'narrator', text:"Crises abroad. Unrest at home. A leaking administration. Your poll numbers are volatile. This speech needs to be the moment you steady the ship." },
                    { speaker:'player', text:"My fellow Americans... I come to you tonight at a pivotal moment in our nation's history.", expression:'serious' },
                    { speaker:'narrator', text:"The nation watches. The world watches. What kind of leader will you be in this moment?" },
                    { type:'choice', choices:[
                        { text:'Reassuring and steady: "We have weathered storms before, and we will weather this one"', effects:{ approval:5, economy:3, partyUnity:3 }, newsFlash:'Presidential address calms nervous nation' },
                        { text:'Urgent call to action: "The time for half-measures is over. We must act decisively"', effects:{ approval:3, military:5, partyUnity:2 }, newsFlash:'President calls for urgent action in primetime address' },
                        { text:'Historic, inspirational: A speech that will be quoted for decades', gems:15, premium:true, effects:{ approval:10, partyUnity:5, international:3 }, newsFlash:'LANDMARK SPEECH: President delivers address already being called historic' }
                    ]},
                    { speaker:'narrator', text:"The red light on the camera goes dark. The speech is over. Now the nation will decide what it meant." },
                    { type:'news', text:'Presidential approval rating shifts following major address to the nation' }
                ]
            },
            // Scene 5: Midterm Elections
            {
                background: 'campaign_rally',
                characters: [
                    { id:'player', position:'center-right' },
                    { id:'jordan', position:'center-left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"Midterm elections in two weeks. If we lose the House, your legislative agenda is dead.", expression:'worried' },
                    { speaker:'player', text:"What do the polls say?", expression:'serious' },
                    { speaker:'jordan', text:"It's a toss-up. Your performance in the crises helped, but people are still nervous about the economy.", expression:'serious' },
                    { speaker:'narrator', text:"Midterm elections are the first major referendum on your presidency. A loss here could cripple your ability to govern." },
                    { type:'choice', choices:[
                        { text:'Campaign hard: Rally in swing districts, put your personal popularity on the line', effects:{ approval:3, partyUnity:3 }, newsFlash:'President barnstorms swing districts ahead of crucial midterms' },
                        { text:'Attack the opposition: Tie them to Crawford\'s obstructionism', effects:{ approval:5, partyUnity:-3 }, newsFlash:'President launches aggressive midterm campaign against opposition' },
                        { text:'Massive ground operation: Deploy unprecedented resources and surrogates', gems:20, premium:true, effects:{ approval:5, partyUnity:5, economy:-2 }, newsFlash:'Historic midterm campaign operation delivers major results' }
                    ]},
                    { speaker:'narrator', text:"The midterm results come in. Your strategy has shaped the future of Congress — and your presidency." },
                    { speaker:'jordan', text:"Two more years until re-election. Let's make them count.", expression:'serious' }
                ]
            }
        ]
    },

    // ===== CHAPTER 4: THE RE-ELECTION =====
    {
        title: 'The Re-Election',
        scenes: [
            // Scene 1: The Challenger
            {
                background: 'press_room',
                characters: [
                    { id:'player', position:'right' },
                    { id:'jordan', position:'left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"We have a new opponent. And this one is serious.", expression:'worried' },
                    { speaker:'narrator', text:"The television shows a confident figure taking the stage at a packed arena. A new challenger has emerged, and they're polling dangerously close." },
                    { speaker:'jordan', text:"They're young, they're hungry, and they're running on change. Sound familiar?", expression:'serious' },
                    { speaker:'player', text:"What's our strategy?", expression:'serious' },
                    { speaker:'narrator', text:"The re-election campaign begins. But this time, you're not the outsider — you're the incumbent defending your record." },
                    { type:'choice', choices:[
                        { text:'Ignore the challenger: Stay presidential, focus on governing', effects:{ partyUnity:3, approval:2 }, newsFlash:'President appears unfazed by emerging challenger' },
                        { text:'Engage early: Define the challenger before they can define themselves', effects:{ approval:5, partyUnity:-2 }, newsFlash:'President goes on the offensive against new rival' },
                        { text:'Launch sophisticated opposition research and strategic counter-campaign', gems:20, premium:true, effects:{ approval:5, partyUnity:3 }, newsFlash:'White House reportedly deploying comprehensive re-election strategy' }
                    ]},
                    { speaker:'jordan', text:"The race is on. We have 18 months to make our case.", expression:'serious' }
                ]
            },
            // Scene 2: Legacy Project
            {
                background: 'oval_office',
                characters: [
                    { id:'player', position:'right' },
                    { id:'jordan', position:'left' }
                ],
                dialogue: [
                    { speaker:'jordan', text:"Before the campaign heats up, we have one window to push through a legacy project. Something big. Something that defines your presidency.", expression:'serious' },
                    { speaker:'player', text:"What are our options?", expression:'neutral' },
                    { speaker:'jordan', text:"A massive infrastructure bill that would rebuild America's roads, bridges, and internet. Creates millions of jobs.", expression:'happy' },
                    { speaker:'jordan', text:"Or... a historic peace treaty. There's an opening to end a decades-old conflict. It would be transformational.", expression:'serious' },
                    { speaker:'narrator', text:"Your legacy will be defined by what you choose to prioritize with your remaining political capital." },
                    { type:'choice', choices:[
                        { text:'Infrastructure bill: Rebuild America, create jobs, boost the economy', effects:{ economy:8, approval:3 }, newsFlash:'President signs landmark infrastructure bill into law' },
                        { text:'Peace treaty: End a generation of conflict, reshape the world order', effects:{ international:10, military:-3, approval:3 }, newsFlash:'HISTORIC: President brokers peace deal that ends decades of conflict' },
                        { text:'Both: An impossibly ambitious dual agenda', gems:25, premium:true, effects:{ economy:5, international:5, approval:5 }, newsFlash:'UNPRECEDENTED: President delivers on both infrastructure and peace in single legislative push' }
                    ]},
                    { speaker:'narrator', text:"Your legacy project reshapes the political landscape heading into the election." }
                ]
            },
            // Scene 3: The Final Debate
            {
                background: 'debate_stage',
                characters: [
                    { id:'player', position:'left' },
                    { id:'crawford', position:'right' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"The final presidential debate. Your challenger stands across the stage, eager to make their case for change." },
                    { speaker:'narrator', text:"The moderator begins: 'The question for the American people is simple — do we stay the course, or do we change direction?'" },
                    { speaker:'crawford', text:"Four years of broken promises! Four years of crisis after crisis! The American people deserve better!", expression:'angry' },
                    { speaker:'narrator', text:"The camera turns to you. 100 million people are watching. This is your moment." },
                    { type:'choice', choices:[
                        { text:'Defend your record: "Look at the facts. We inherited chaos and delivered results."', effects:{ approval:5, economy:2 }, newsFlash:'President makes forceful case for second term based on results' },
                        { text:'Vision for the future: "We\'ve built the foundation. Now let me show you what\'s next."', effects:{ approval:3, economy:3, international:2 }, newsFlash:'President pivots to future-focused vision in final debate' },
                        { text:'Knockout moment: Deliver a line that ends the debate and the election', gems:15, premium:true, effects:{ approval:10, partyUnity:3 }, newsFlash:'ELECTION OVER? Presidential debate moment stuns the nation' }
                    ]},
                    { speaker:'narrator', text:"The debate ends. Pundits immediately declare winners and losers, but only the voters get the final say." }
                ]
            },
            // Scene 4: October Surprise
            {
                background: 'situation_room',
                characters: [
                    { id:'player', position:'center-right' },
                    { id:'nash', position:'center-left' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"Two weeks before the election. You're woken by urgent knocking on the presidential bedroom door." },
                    { speaker:'nash', text:"Mr. President, we have a crisis. A terrorist cell has been identified planning an imminent attack on American soil.", expression:'serious' },
                    { speaker:'player', text:"How credible is the intelligence?", expression:'worried' },
                    { speaker:'nash', text:"Extremely. We have satellite confirmation, intercepted communications, and a source on the inside. We need to act within hours.", expression:'serious' },
                    { speaker:'narrator', text:"An October surprise that could change everything. The election is in two weeks. Your response will either win or lose you the presidency." },
                    { type:'choice', choices:[
                        { text:'Quiet resolution: Handle it covertly, minimal public attention', effects:{ military:5, approval:3 }, newsFlash:'Reports of elevated security activity in major cities' },
                        { text:'Public response: Address the nation, show leadership under fire', effects:{ approval:8, military:3, partyUnity:-2 }, newsFlash:'BREAKING: President addresses nation on foiled terror plot' },
                        { text:'Decisive strike: Authorize a bold military operation that eliminates the threat completely', gems:25, premium:true, effects:{ approval:10, military:8, international:-3 }, newsFlash:'DRAMATIC: President orders operation that eliminates terror threat' }
                    ]},
                    { speaker:'narrator', text:"The crisis is resolved. But its impact on the election remains to be seen." }
                ]
            },
            // Scene 5: Re-Election Night
            {
                background: 'campaign_rally',
                characters: [
                    { id:'player', position:'center-right' },
                    { id:'jordan', position:'center-left' }
                ],
                dialogue: [
                    { speaker:'narrator', text:"Election night. Again. But this time, the stakes feel even higher. You're defending your record, your legacy, your vision." },
                    { speaker:'jordan', text:"Returns are coming in. It's going to be another long night.", expression:'worried' },
                    { speaker:'narrator', text:"Hours pass. States are called one by one. The electoral map takes shape." },
                    { speaker:'jordan', text:"The swing states... they're breaking our way. We're going to win this.", expression:'happy' },
                    { speaker:'narrator', text:"The final states are called. The networks project the result. The crowd erupts." },
                    { speaker:'jordan', text:"Four more years, Mr. President. Four more years.", expression:'happy' },
                    { speaker:'narrator', text:"You've done it. Re-elected. The American people have spoken — they believe in your vision." },
                    { type:'choice', choices:[
                        { text:'"Thank you, America. The best is yet to come."', effects:{ approval:3, partyUnity:3 } },
                        { text:'"This victory belongs to every citizen who believed. Now let\'s finish what we started."', effects:{ approval:5, economy:2 } },
                        { text:'Deliver a legacy-defining victory speech that unites the entire nation', gems:10, premium:true, effects:{ approval:8, partyUnity:5, international:3 }, newsFlash:'RE-ELECTED: President delivers speech that brings the nation together' }
                    ]},
                    { speaker:'narrator', text:"As the confetti falls and the crowd celebrates, you look out at the faces of a nation that chose you — twice. The story of your presidency continues." }
                ]
            }
        ]
    }
];


// === ENDING SYSTEM ===
function showEnding() {
    G.screen = 'ending';
    hideStatsBar();
    hideDialogue();
    hideChoices();

    const total = Object.values(G.stats).reduce((a, b) => a + b, 0);
    const avg = Math.round(total / 5);

    let badge, title, text;
    if (avg >= 75) {
        badge = 'LEGENDARY PRESIDENT';
        title = 'A Legacy for the Ages';
        text = `President ${G.player.name} will be remembered as one of the greatest leaders in American history. Your decisions shaped a stronger, more united nation. History books will celebrate your vision and courage.`;
    } else if (avg >= 60) {
        badge = 'GREAT PRESIDENT';
        title = 'A Successful Presidency';
        text = `President ${G.player.name} served with distinction. While not without controversy, your leadership guided the nation through turbulent times. Your legacy will be viewed favorably by historians.`;
    } else if (avg >= 45) {
        badge = 'AVERAGE PRESIDENT';
        title = 'A Mixed Legacy';
        text = `President ${G.player.name}'s time in office was marked by both achievements and setbacks. History will debate your decisions, but you served your country to the best of your ability.`;
    } else {
        badge = 'STRUGGLING PRESIDENT';
        title = 'A Difficult Tenure';
        text = `President ${G.player.name}'s presidency was plagued by crises and declining support. While you faced impossible challenges, many wonder what might have been with different choices.`;
    }

    const screen = document.getElementById('endingScreen');
    document.getElementById('endingBadge').textContent = badge;
    document.getElementById('endingTitle').textContent = title;
    document.getElementById('endingText').textContent = text;

    const party = PARTIES.find(p => p.id === G.player.party);
    document.getElementById('endingStats').innerHTML = `
        <div class="end-stat"><div class="end-stat-label">APPROVAL</div><div class="end-stat-val">${G.stats.approval}%</div></div>
        <div class="end-stat"><div class="end-stat-label">ECONOMY</div><div class="end-stat-val">${G.stats.economy}</div></div>
        <div class="end-stat"><div class="end-stat-label">MILITARY</div><div class="end-stat-val">${G.stats.military}</div></div>
        <div class="end-stat"><div class="end-stat-label">INTERNATIONAL</div><div class="end-stat-val">${G.stats.international}</div></div>
        <div class="end-stat"><div class="end-stat-label">PARTY UNITY</div><div class="end-stat-val">${G.stats.partyUnity}</div></div>
        <div class="end-stat"><div class="end-stat-label">PARTY</div><div class="end-stat-val" style="font-size:14px;color:${party?party.color:'#888'}">${party?party.name:'Independent'}</div></div>
    `;
    screen.classList.add('active');
}

// === SAVE / LOAD ===
function saveGame() {
    try {
        const save = {
            player: G.player,
            stats: G.stats,
            gems: G.gems,
            chapter: G.chapter,
            sceneIndex: G.sceneIndex,
            choices: G.choices,
            vpChoice: G.vpChoice
        };
        localStorage.setItem('cicSave', JSON.stringify(save));
    } catch(e) {}
}

function loadGame() {
    try {
        const data = JSON.parse(localStorage.getItem('cicSave'));
        if (data) {
            G.player = data.player;
            G.stats = data.stats;
            G.gems = data.gems;
            G.chapter = data.chapter;
            G.sceneIndex = data.sceneIndex;
            G.choices = data.choices || {};
            G.vpChoice = data.vpChoice;
            return true;
        }
    } catch(e) {}
    return false;
}

// === INPUT HANDLING ===
// Dialogue tap (click + touch)
document.getElementById('dialogueBox').addEventListener('click', handleDialogueTap);
document.getElementById('dialogueBox').addEventListener('touchend', function(e) {
    e.preventDefault();
    handleDialogueTap();
});

// Prevent zoom/scroll on mobile
document.addEventListener('touchmove', function(e) {
    if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

// Double tap prevention
let lastTap = 0;
document.addEventListener('touchend', function(e) {
    const now = Date.now();
    if (now - lastTap < 300) e.preventDefault();
    lastTap = now;
}, { passive: false });

// Keyboard support
document.addEventListener('keydown', function(e) {
    if (e.key === ' ' || e.key === 'Enter') {
        if (G.screen === 'game' && !G.showingChoices) {
            handleDialogueTap();
        }
    }
    // Number keys for choices
    if (G.showingChoices && e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key) - 1;
        const btns = document.querySelectorAll('.choice-btn');
        if (btns[idx]) btns[idx].click();
    }
});

// Stats bar tap to open detail
document.getElementById('statsBar').addEventListener('click', function(e) {
    if (!e.target.closest('.gem-display') && !e.target.closest('.gem-plus')) {
        openStatsModal();
    }
});

// === GAME START ===
window.startNewGame = function() {
    // Reset state
    G.player = { name:'Alex', gender:'male', skinTone:0, hairStyle:0, hairColor:0, suitColor:0, party:null };
    G.stats = { approval:50, economy:50, military:50, international:50, partyUnity:50 };
    G.gems = 50;
    G.chapter = 0;
    G.sceneIndex = 0;
    G.dialogueIndex = 0;
    G.choices = {};
    G.vpChoice = null;
    G.currentScene = null;
    G.currentDialogue = null;
    G.showingChoices = false;

    // Hide all screens
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('newsTicker').classList.add('hidden');
    hideStatsBar();
    hideDialogue();
    hideChoices();

    // Show creator
    G.screen = 'creator';
    const screen = document.getElementById('creatorScreen');

    // Reset creator panel HTML
    screen.querySelector('.creator-panel').innerHTML = `
        <h2>CREATE YOUR CHARACTER</h2>
        <div class="creator-grid">
            <div class="creator-preview">
                <canvas id="creatorCanvas" width="300" height="500"></canvas>
            </div>
            <div class="creator-options">
                <div class="creator-field">
                    <label>YOUR NAME</label>
                    <input type="text" id="playerName" placeholder="Enter your name..." maxlength="20" value="Alex">
                </div>
                <div class="creator-field">
                    <label>GENDER</label>
                    <div class="option-row" id="genderOptions">
                        <button class="opt-btn active" onclick="setCreatorOption('gender','male',this)">Male</button>
                        <button class="opt-btn" onclick="setCreatorOption('gender','female',this)">Female</button>
                    </div>
                </div>
                <div class="creator-field">
                    <label>SKIN TONE</label>
                    <div class="option-row" id="skinOptions">
                        ${SKIN_TONES.map((c,i) => `<button class="color-btn${i===0?' active':''}" style="background:${c}" onclick="setCreatorOption('skinTone',${i},this)"></button>`).join('')}
                    </div>
                </div>
                <div class="creator-field">
                    <label>HAIR STYLE</label>
                    <div class="option-row">
                        ${['Short','Medium','Long','Buzz','Curly'].map((s,i) => `<button class="opt-btn${i===0?' active':''}" onclick="setCreatorOption('hairStyle',${i},this)">${s}</button>`).join('')}
                    </div>
                </div>
                <div class="creator-field">
                    <label>HAIR COLOR</label>
                    <div class="option-row">
                        ${HAIR_COLORS.map((c,i) => `<button class="color-btn${i===0?' active':''}" style="background:${c}" onclick="setCreatorOption('hairColor',${i},this)"></button>`).join('')}
                    </div>
                </div>
                <div class="creator-field">
                    <label>SUIT COLOR</label>
                    <div class="option-row">
                        ${SUIT_COLORS.map((c,i) => `<button class="color-btn${i===0?' active':''}" style="background:${c}" onclick="setCreatorOption('suitColor',${i},this)"></button>`).join('')}
                    </div>
                </div>
                <button class="btn-primary" onclick="finishCreator()" style="margin-top:20px;width:100%">BEGIN YOUR STORY</button>
            </div>
        </div>
    `;

    screen.classList.add('active');
    setTimeout(updateCreatorPreview, 100);
};

window.continueGame = function() {
    if (loadGame()) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        G.screen = 'game';
        showStatsBar();
        updateStatsUI();
        startScene(G.chapter, G.sceneIndex);
    }
};

// === AUTO-SAVE ===
setInterval(function() {
    if (G.screen === 'game') saveGame();
}, 10000);

// === INIT ===
function init() {
    resizeCanvas();

    // Check for save
    if (loadGame()) {
        document.getElementById('btnContinue').style.display = 'inline-block';
    }

    // Show title
    document.getElementById('titleScreen').classList.add('active');
}

// Handle visibility change (mobile app backgrounding)
document.addEventListener('visibilitychange', function() {
    if (document.hidden && G.screen === 'game') {
        saveGame();
    }
});

// Start
init();

