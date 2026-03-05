let canvas = document.getElementById("MeuCanvas");
let ctx = canvas.getContext("2d");

let score = 0;
let scoreX = 50;
let scoreY = 50;
let scoreColor = "yellow"

//bala
let circleX = 400; //posição eixo X 
let circleY = 300; //posição eixo Y
let circleAng = Math.random() * 2*Math.PI; 
let circleSpeed = 1; 
let circleSpeedX = Math.cos(circleAng) * circleSpeed;
let circleSpeedY = Math.sin(circleAng) * circleSpeed;

//aviao
let shipx = 400; //posição eixo X
let shipY = 500; //posição eixo Y
let shipW = 90; //largura da imagem
let shipH = 100; //altura da imagem

let player = new Image()
player.src = "aviao.webp" //imagem do aviao 

//bala
let bullet = new Image()
bullet.src = "bala.webp"// imagem balas
let bulletW = 30; //largura da bala
let bulletH = 40; //altura da bala
let bulletSpeed = 3; //velocidade da bala
let bulletRadius = bulletW/2; //raio da bala para colisão

let bullets = [[400,-100],[400,-100],[400,-100], [400,-100],[400,-100],[400,-100],[400,-100],[400,-100],[400,-100], [400,-100],[400,-100],[400,-100]];//quantidade de balas

//imagem de fundo
let bg = new Image();
bg.src = "background.jpg";

let bgW = canvas.width;
let bgH = canvas.height;
let bgY1 =0;
let bgY2 = bgH;
let bgSpeed = 1;

//inimigo
let enemy = new Image()
enemy.src = "inimigo.png"
let enW = 150; //largura
let enH = 130; //altura
let enHP = 3;
let enemies = [[100, 50, 1, enHP],[550, 50, -1, enHP]]; //quantos inimigos (2) e suas posições (eixo x, eixo y(quanto maior o valor, mais baixo fica))
let enSpeed = 0.8;
let enRadius = enW/2;
let enSpawnCD = 3;
let enSpawnTimer = 0;

canvas.addEventListener(
    "mousemove",
    function(event)
    {
        let rect = canvas.getBoundingClientRect();
        shipx = event.clientX - rect.left - shipW/2;
        //shipY = event.clientY - rect.top - shipH/2;
        //console.log(`Coords: ${x}, ${y}`);
        
    }
);

canvas.addEventListener(
    "click",
    function(event)
    {
        for(let i = 0; i < bullets.length; i++)
        {
            if(bullets[i][1] <= -bulletH/2)
            {
                bullets[i][0] = shipx + shipW/2;
                bullets[i][1] = shipY;
                break;
            }
        }
    }
);

function desenha()
{

    ctx.clearRect(0,0,canvas.width,canvas.height); 

    circleX += circleSpeedX;
    circleY += circleSpeedY;

    if (circleX <= 0 || circleX >= canvas.width)
    {
        circleX -= circleSpeedX;
        circleSpeedX *= -1; 
    }

    if(circleY <= 0 || circleY >= canvas.height)
    {
        circleY -= circleSpeed;
        circleSpeedY *= -1;
    }  

   
    ctx.beginPath();
    ctx.arc(circleX, circleY,20,0,2*Math.PI);
    ctx.fill();
}

function drawBullet()
{
    for (let i = 0; i<bullets.length;i++)
    {
        bullets[i][1] -= bulletSpeed;
        ctx.beginPath();
        ctx.drawImage(
            bullet,
            bullets [i][0] - bulletW/2,
            bullets [i][1] - bulletH/2,
            bulletW,
            bulletH
        );
    }
}


function drawBG()
{
    bgY1 += bgSpeed;
    bgY2 += bgSpeed;

    if(bgY1 >= bgH)
    {
        bgY1 -= 2 * bgH;
    }

    if(bgY2 >= bgH)
    {
        bgY2 -= 2 * bgH;
    }

    ctx.beginPath();
    ctx.drawImage(
        bg,
        0,
        bgY1,
        bgW,
        bgH
    );

    ctx.beginPath();
    ctx.drawImage(
        bg,
        0,
        bgY2,
        bgW,
        bgH
    );
}

function drawEnemy()
{
    enSpawnTimer += 1/60;

    if (enSpawnTimer >= enSpawnCD)
    {
        enSpawnTimer = 0;
        let x = Math.random() * canvas.width;
        let y = Math.random() * 100 + 50
        let dir = Math.random() * 2 - 1
        let e = [x, y, dir, enHP];
        enemies.push(e);
    }

    ctx.beginPath();

    for(let i = 0; i < enemies.length; i++)
    {
        //movimento do inimigo em direção ao foguete
        let dx = shipx - enemies[i][0];
        let dy = shipY - enemies[i][1];
        let dist = Math.sqrt(dx*dx + dy*dy);

        enemies[i][0] += (dx/dist) * enSpeed;
        enemies[i][1] += (dy/dist) * enSpeed;

        ctx.drawImage(
            enemy,
            enemies[i][0],
            enemies[i][1], 
            enW,
            enH
        );
    }
}

//colisão da bala com o inimigo
function collisionBulletEnemy(b, e)
{
    let colidiu = false;

    let bx = b[0];
    let by = b[1];

    let ex = e[0] + enW/2;
    let ey = e[1] + enH/2;

    let dist = Math.sqrt(
        (bx - ex)**2 +
        (by - ey)**2   
    );

    let somaDosRaios = enRadius + bulletRadius;

    if(dist < somaDosRaios)
    {
        colidiu = true;
    }

    return colidiu;
}

function collisionTest()
{
    for(let i = 0; i < bullets.length; i++)
    {
        for(let j = 0; j < enemies.length; j++)
        {
           if(collisionBulletEnemy(bullets[i], enemies[j]))
           {
            bullets[i][1] = -500; //tira a bullet da tela
            enemies[j][3] -= 1; //tira uma "vida" do inimigo

            if (enemies[j][3] == 0)
            {
                enemies.splice(j, 1);
                score += 1;
            }
           }
        }
    }
}

function drawScore()
{
    ctx.beginPath();
    ctx.fillStyle = scoreColor;
    ctx.font = "50px Arial";
    ctx.fillText(score, scoreX, scoreY);
}

function jogar(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBG();

    ctx.beginPath();
    ctx.drawImage(player, shipx, shipY, shipW, shipH);
    
    drawBullet();
    drawEnemy();
    collisionTest();
    drawScore();
}

setInterval(jogar, 1000/50)