class Ball {
    constructor(x, y, radius, color, team = 'neutral') {
        this.radius = radius;
        this.color = color;
        this.team = team;
        
        // Gameplay States
        this.health = 100;
        this.isShieldActive = true;
        this.shieldRotation = 0;
        this.weaponActive = false;
        this.weaponTimer = 0;

        // Create Matter.js physics body
        this.body = Matter.Bodies.circle(x, y, radius, {
            restitution: 1.0, 
            friction: 0,
            frictionStatic: 0,
            frictionAir: 0,
            label: 'ball' // Label helps us identify this body during collisions
        });

        // Link this entire Ball object to the physics body so we can find it later
        this.body.gameObject = this;

        // Lock rotation physics
        this.body.inertia = Infinity;
        this.body.inverseInertia = 0;
    }

    addToWorld(world) {
        Matter.Composite.add(world, this.body);
    }

    // This logic runs 60 times a second inside gameLoop
    update() {
        // If a weapon was activated, count down its active timer
        if (this.weaponActive) {
            this.weaponTimer--;
            if (this.weaponTimer <= 0) {
                this.weaponActive = false;
            }
        }
    }

    // THIS IS THE LOGIC TRIGGER: Runs only when the ball hits something!
    onHit(otherBody) {
        // If we hit a wall boundary
        if (otherBody.isStatic) {
            console.log(`${this.color} ball smacked a wall! Triggering ability...`);
            this.activateWeapon();

            if(otherBody.isFloor) {
                // --- THE SUPER BOUNCE HACK ---
                // Let's check if the static body we hit is specifically the floor or ceiling 
                // by looking at the ball's vertical velocity direction.
                // We multiply its current velocity components to give it an intentional speed boost!
                
                if(this.body.velocity.y < 10) { // Only boost if we're moving downward fast enough to prevent infinite small bounces
                    Matter.Body.setVelocity(this.body, {
                        x: this.body.velocity.x,
                        y: this.body.velocity.y * 1.1
                    });
                }

            }
        }
        // If we hit another ball
        else if (otherBody.label === 'ball') {
            const otherBall = otherBody.gameObject;
            if (otherBall && otherBall.team !== this.team) {
                console.log(`${this.color} ball hit enemy ${otherBall.color} ball!`);
                this.dealDamage(otherBall, 10);
            }
        }
    }

    activateWeapon() {
        this.weaponActive = true;
        this.weaponTimer = 60; // Keep weapon active for 60 frames (~1 second)
    }

    dealDamage(targetBall, amount) {
        if (targetBall.isDead) return; // Don't damage something already dead

        if (targetBall.isShieldActive) {
            targetBall.isShieldActive = false;
            console.log(`${targetBall.color}'s shield popped!`);
        } else {
            targetBall.health -= amount;
            console.log(`${targetBall.color} health is now: ${targetBall.health}`);
            
            // Check for death condition
            if (targetBall.health <= 0) {
                targetBall.health = 0;
                targetBall.isDead = true;
                console.log(`${targetBall.color} ball has died!`);
            }
        }
    }

    draw(ctx) {
        const pos = this.body.position;

        // Update timers/states right before drawing
        this.update();

        ctx.save();
        ctx.translate(pos.x, pos.y);

        // 1. Draw Core Body
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.health <= 0 ? '#333' : this.color; // Turn gray if dead
        ctx.fill();
        ctx.closePath();

        // 2. Draw Health Floating Text above ball
        if (this.health > 0) {
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`HP: ${this.health}`, 0, -this.radius - 25);
        }

        // 3. Draw Ability: Active Weapon (Let's draw a red spike ring when active)
        if (this.weaponActive && this.health > 0) {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = 6;
            ctx.stroke();
            ctx.closePath();
        }

        // 4. Draw Ability: Shield Ring
        if (this.isShieldActive && this.health > 0) {
            this.shieldRotation += 0.02;
            ctx.rotate(this.shieldRotation);
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 15, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.6)';
            ctx.lineWidth = 4;
            ctx.setLineDash([10,6]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.closePath();
        }

        ctx.restore();
    }
}