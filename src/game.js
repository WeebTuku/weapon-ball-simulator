const { Engine, Runner, Composite } = Matter;

// 1. Initialize the Physics Engine
const engine = Engine.create();
const runner = Runner.create();
Runner.run(runner, engine);

// --- THE FIX ---
// Force the engine to allow bounces at micro-velocities (default is usually around 2)
engine.grid = Matter.Grid ? Matter.Grid.create() : null; // Ensure grid object properties won't bottleneck
Matter.Resolver._restingThresh = 0.001; // Set the resting threshold close to zero
// ----------------


// Increase solver iterations to better resolve low-velocity collisions
engine.positionIterations = 10;
engine.velocityIterations = 10;

// 2. Set up the Canvas & 2D Context (Our Drawing Tool)
const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

// 3. Create the Environment Walls (Invisible to the viewer, but active in physics)
const floor = Matter.Bodies.rectangle(400, 590, 800, 20, { isStatic: true, restitution: 10, friction: 0, frictionStatic: 0, isFloor: true});
const leftWall = Matter.Bodies.rectangle(10, 300, 20, 600, { isStatic: true, restitution: 1, friction: 0, frictionStatic: 0 });
const rightWall = Matter.Bodies.rectangle(790, 300, 20, 600, { isStatic: true, restitution: 1, friction: 0, frictionStatic: 0 });
const ceiling = Matter.Bodies.rectangle(400, 10, 800, 20, { isStatic: true, restitution: 1, friction: 0, frictionStatic: 0, isCeiling: true });

Composite.add(engine.world, [floor, leftWall, rightWall, ceiling]);

// 4. Spawn our Balls using our Class

let balls = [];

// Change this line in game.js to assign teams:
const ball1 = new Ball(200, 200, 30, '#ff4757', 'red-team');
const ball2 = new Ball(600, 250, 30, '#2ed573', 'green-team');
const ball3 = new Ball(100, 500, 30, '#0000ff', 'blue-team');

ball1.addToWorld(engine.world);
ball2.addToWorld(engine.world);
ball3.addToWorld(engine.world);

balls.push(ball1, ball2, ball3);

// Give them some initial horizontal speed
Matter.Body.setVelocity(ball1.body, { x: 5, y: 0 });
Matter.Body.setVelocity(ball2.body, { x: -5, y: 0 });


// 5. THE CUSTOM GAME LOOP (Runs ~60 times a second)
function gameLoop() {
    // Phase A: Clear the screen from the previous frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Phase B: Draw the Arena Boundaries
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 580, 800, 20); // Floor
    ctx.fillRect(0, 0, 20, 600);   // Left Wall
    ctx.fillRect(780, 0, 20, 600);  // Right Wall
    ctx.fillRect(0, 0, 800, 20);   // Ceiling

    // --- CLEANUP AND RENDER PHASE ---
    
    // Step A: Check if any ball died on this frame
    balls.forEach(ball => {
        if (ball.isDead && ball.body) {
            // Remove its body completely from Matter.js simulation world
            Composite.remove(engine.world, ball.body);
            ball.body = null; // Clear out reference so we don't try removing it again
        }
    });

    // Step B: Filter our array to keep ONLY alive balls
    balls = balls.filter(ball => !ball.isDead);

    // Step C: Draw the remaining alive balls
    balls.forEach(ball => {
        ball.draw(ctx);
    });

    // Request the next frame
    requestAnimationFrame(gameLoop);
}

// --- COLLISION LOGIC DETECTOR ---
Matter.Events.on(engine, 'collisionStart', function(event) {
    const pairs = event.pairs;

    // A single frame can have multiple item collisions, loop through them
    for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i];

        // Check if Body A is a ball, and trigger its hit logic
        if (pair.bodyA.label === 'ball' && pair.bodyA.gameObject) {
            pair.bodyA.gameObject.onHit(pair.bodyB);
        }
        
        // Check if Body B is a ball, and trigger its hit logic
        if (pair.bodyB.label === 'ball' && pair.bodyB.gameObject) {
            pair.bodyB.gameObject.onHit(pair.bodyA);
        }
    }
});
// ---------------------------------

// Start the loop!
gameLoop();