const { Engine, Render, Runner, Composite } = Matter;

const engine = Engine.create();
const canvasElement = document.getElementById('simCanvas');
const render = Render.create({
    canvas: canvasElement,
    engine: engine,
    options: {
        width: 800, 
        height: 600,
        wireframes: false,
        background: '#111'
    }
});

// Create our static floor and boundary walls (no friction, perfectly elastic)
const wallOptions = {
    isStatic: true,
    restitution: 1,
    friction: 0,
    render: { fillStyle: '#333' }
};

const floor = Matter.Bodies.rectangle(400, 590, 800, 20, wallOptions);
const leftWall = Matter.Bodies.rectangle(-10, 300, 20, 600, wallOptions);
const rightWall = Matter.Bodies.rectangle(810, 300, 20, 600, wallOptions);
const topWall = Matter.Bodies.rectangle(400, -10, 800, 20, wallOptions);
Composite.add(engine.world, [floor, leftWall, rightWall, topWall]);

// --- USING OUR NEW CLASS ---

// Ball 1: Standard Neon Red Ball (No image)
const standardBall = new Ball(300, 100, 25, '#ff4757');
standardBall.addToWorld(engine.world);
// give initial horizontal velocity
Matter.Body.setVelocity(standardBall.body, { x: 5, y: 0 });

// Ball 2: Ball with a picture texture!
// For testing, we are using a sample placeholder image from the web (a smiley face)
const textureUrl = 'https://picsum.photos/id/1005/100/100'; 
const pictureBall = new Ball(500, 50, 35, '#2ed573', textureUrl);
pictureBall.addToWorld(engine.world);
Matter.Body.setVelocity(pictureBall.body, { x: -4, y: 0 });

// Swordball: a ball with an attached rotating rectangle
const swordBall = new Swordball(200, 80, 28, '#1e90ff', null, { swordLength: 80, swordWidth: 10, rotationSpeed: 0.6 });
swordBall.addToWorld(engine.world, engine);
Matter.Body.setVelocity(swordBall.body, { x: 6, y: 0 });

// ----------------------------

Render.run(render);
const runner = Runner.create();
Runner.run(runner, engine);