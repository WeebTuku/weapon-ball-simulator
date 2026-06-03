// 1. Module aliases - think of these as grabbing the tools we need from Matter.js
const { Engine, Render, Runner, Bodies, Composite } = Matter;

// 2. Create the engine (handles the physics math)
const engine = Engine.create();

// 3. Create the renderer (handles drawing the shapes onto our canvas)
const canvasElement = document.getElementById('simCanvas');
const render = Render.create({
    canvas: canvasElement,
    engine: engine,
    options: {
        width: 800,
        height: 600,
        wireframes: false, // Set to false so we see solid colors instead of outlines
        background: '#111'
    }
});

// 4. Create a floor so things don't fall forever
// Bodies.rectangle(x, y, width, height, { options })
const floor = Bodies.rectangle(400, 590, 800, 20, { 
    isStatic: true, // "isStatic: true" means the floor won't fall down or move when hit
    render: { fillStyle: '#333' } 
});

// 5. Create a test ball
// Bodies.circle(x, y, radius, { options })
const testBall = Bodies.circle(400, 100, 20, {
    restitution: 0.8, // Bounciness! 0 = no bounce, 1 = perfect bounce
    render: { fillStyle: '#ff4757' } // Neon red color
});

// 6. Add the floor and the ball to our physics world
Composite.add(engine.world, [floor, testBall]);

// 7. Run the renderer and the physics engine loop
Render.run(render);
const runner = Runner.create();
Runner.run(runner, engine);