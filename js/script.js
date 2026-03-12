// On enregistre notre canva dans la variable canvaJeu, ensuite
// on crée la variable ctx pour stocker le contexte 2d
var canvaJeu = document.getElementById("monCanva");
var ctx = canvaJeu.getContext("2d");

// Couleurs et typos
var rootStyles = getComputedStyle(document.documentElement);
var gold = rootStyles.getPropertyValue("--gold-clair");
var darkGold = rootStyles.getPropertyValue("--gold-fonce");
var bleu = rootStyles.getPropertyValue("--bleu-fonce");

// Position de la balle
var positionX = canvaJeu.width / 2;
var positionY = canvaJeu.height - 30;

// Vitesse de la balle
var vitesseX = 2;
var vitesseY = -2;

// Variables qui définissent notre "raquette"
var raquetteW = 100;
var raquetteH = 10;
var raquetteX = (canvaJeu.width - raquetteW) / 2;

// On mémorise l'état des touches gauche et droite dans des variables booléennes, ici
// elle sont en false par défaut car au début elles ne sont pas enfoncées
var droiteAppui = false;
var gaucheAppui = false;

var rayonBalle = 10; // rayon du cercle qu'on utilise pour les calculs

// Briques (nombre/rangée & colonne, taille, espacement...)
var briqueRangee = 6;
var briqueColonne = 3;
var briqueW = 100;
var briqueH = 50;
var briquePadding = 10;
var briqueOffsetTop = 30;
var briqueOffsetLeft = 30;

// Le score est stocké dans cette variable, qui est à 0 par défaut au début
var score = 0;

// On dispose un nombre de vies au joueur
var vies = 3;

var briques = []; // Initilisation du tableau qui va stocker les briques

// On parcourt les lignes et les colonnes et on crée des nouvelles briques
for (var colonne = 0; colonne < briqueColonne; colonne++) {
    briques[colonne] = [];
    for (var rangee = 0; rangee < briqueRangee; rangee++) {
        briques[colonne][rangee] = { positionX: 0, positionY: 0, status: 1 }; // status 1 = brique apparente
    }
}

// On détecte si la flèche de gauche ou de droite a été enfoncée, puis on exécute 
// la fonction keyDownHandler / keyUpHandler selon le cas
document.addEventListener("keydown", keyDownHandler, false); // keydown = touche enfoncée
document.addEventListener("keyup", keyUpHandler, false); // keyup = touche relâchée
document.addEventListener("mousemove", mouseMoveHandler, false); // mousemove = mouvement de la souris

// TOUCHES MOBILES
document.addEventListener("touchstart", touchHandler, { passive: false }); // touchstart = doigt sur l'écran
document.addEventListener("touchmove", touchHandler, { passive: false }); // touchmove = mouvement avec le doigt sur l'écran
//document.addEventListener("touchend", handleEnd); // touchend = l'utilisateur arrête de toucher l'écran
//document.addEventListener("touchcancel", handleCancel); // touchcancel = le doigt sort de l'écran lors de l'appui

function touchHandler(e) {
    if (e.touches) {

        var touchX = e.touches[0].clientX - canvaJeu.offsetLeft;

        if (touchX > raquetteW / 2 && touchX < canvaJeu.width - raquetteW / 2) {
            raquetteX = touchX - raquetteW / 2;
        }

        e.preventDefault();
    }
}

// On calcule la position horizontale (x) de la souris, le mouvement est limité à la taille du canva
// de façon à ce que la raquette s'arrête aux bords horizontaux
function mouseMoveHandler(e) {
    var sourisX = e.clientX - canvaJeu.offsetLeft;
    if (sourisX > raquetteW / 2 && sourisX < canvaJeu.width - raquetteW / 2) {
        raquetteX = sourisX - raquetteW / 2;
    }
}

// Quand on presse une touche l'information est stockée dans une variable, la
// variable concernée est mise sur true
function keyDownHandler(e) {
    //ArrowRight suffit pour la plupart des navigateur masi on utilise aussi Right pour Edge je crois
    if (e.key == "Right" || e.key == "ArrowRight") {
        droiteAppui = true;
    } else if (e.key == "Left" || e.key == "ArrowLeft") {
        gaucheAppui = true;
    }
}

// Quand la touche est relâchée elle revient à false
function keyUpHandler(e) {
    if (e.key == "Right" || e.key == "ArrowRight") {
        droiteAppui = false;
    } else if (e.key == "Left" || e.key == "ArrowLeft") {
        gaucheAppui = false;
    }
}

// Fonction qui permet la collision de la balle et de sbriques
// Si le centre de la balle se trouve dans une brique -> changement de direction 
function collisionBriques() {
    for (var colonne = 0; colonne < briqueColonne; colonne++) {
        for (var rangee = 0; rangee < briqueRangee; rangee++) {
            var b = briques[colonne][rangee];
            if (b.status == 1) {
                // Pour que le centre de la balle soit dans la brique les 4 affirmations doivent être vraies
                if (
                    positionX > b.positionX &&
                    positionX < b.positionX + briqueW &&
                    positionY > b.positionY &&
                    positionY < b.positionY + briqueH
                ) {
                    vitesseY = -vitesseY;
                    b.status = 0; // brique touchée, on la cache !
                    score++; // Permet d'ajouter un point au score a chaque brique touchée (+= si on veut plus que 1 point)
                    // Si toutes les briques ont été touchées, alors partie gagnée
                    if (score == briqueRangee * briqueColonne) {
                        alert("C'est gagné, Bravo! Score : " + score);
                        document.location.reload();
                    }
                }
            }
        }
    }
}

// Fonction qui permet d'afficher le score du joueur
function defScore() {
    ctx.font = "20px Cinzel";
    ctx.fillStyle = gold;
    ctx.fillText("Score: " + score, 8, 20);
}

// Fonction qui permet d'afficher le nombre de vies du joueur
function defVies() {
    ctx.font = "20px Cinzel";
    ctx.fillStyle = gold;
    ctx.fillText("Vies: " + vies, canvaJeu.width - 65, 20);
}

// Fonction qui permet de dessiner notre balle
function dessinerBalle() {
    ctx.beginPath();
    // paramètres : x, y, rayon de l'arc, angle de départ & fin, ...
    ctx.arc(positionX, positionY, rayonBalle, 0, Math.PI * 2);
    ctx.fillStyle = darkGold;
    ctx.fill();
    ctx.closePath();
}

// Fonction qui permet de dessiner notre raquette
function dessinerRaquette() {
    ctx.beginPath();
    ctx.rect(raquetteX, canvaJeu.height - raquetteH, raquetteW, raquetteH);
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.closePath();
}

// Fonction qui permet de dessiner nos briques
// On parcourt les lignes et les colonnes pour attribuer une position X/Y, puis on
// dessine les briques à chaque itération de la boucle
function dessinerBriques() {
    for (var colonne = 0; colonne < briqueColonne; colonne++) {
        for (var rangee = 0; rangee < briqueRangee; rangee++) {
            if (briques[colonne][rangee].status == 1) { // status 1 = affichage; 0 = brique touchée, cacher
                var briqueX = colonne * (briqueW + briquePadding) + briqueOffsetLeft;
                var briqueY = rangee * (briqueH + briquePadding) + briqueOffsetTop;
                briques[colonne][rangee].positionX = briqueX;
                briques[colonne][rangee].positionY = briqueY;
                ctx.beginPath();
                ctx.rect(briqueX, briqueY, briqueW, briqueH);
                ctx.fillStyle = gold;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}



// Fonction qui dessine la trajectoire et empêche la répétition des frame
function dessiner() {
    ctx.clearRect(0, 0, canvaJeu.width, canvaJeu.height)
    dessinerBriques();
    dessinerBalle();
    dessinerRaquette();
    defScore();
    defVies();
    collisionBriques();
    positionX += vitesseX;
    positionY += vitesseY;

    // Gestion des collisions: lorsque la distance entre le centre de la balle et le bord
    // du mur est la même que le rayon de la balle, on change de direction -> on évite que la balle
    // s'enfonce dans le mur jusqu'à son centre

    // Si la balle touche le bord de gauche OU (||) le bord de droite
    if (positionX + vitesseX > canvaJeu.width - rayonBalle || positionX + vitesseX < rayonBalle) {
        vitesseX = -vitesseX;
    }
    // Si la balle touche le bord du haut -> collision
    // MAIS si elle touche le bord du bas alors game over !
    if (positionY + vitesseY < rayonBalle) {
        vitesseY = -vitesseY;
    } else if (positionY + vitesseY > canvaJeu.height - rayonBalle) {

        // On fait en sorte que la raquette ne compte pas pour le sol et que la balle rebondisse dessus
        if (positionX > raquetteX && positionX < raquetteX + raquetteW) {
            vitesseY = -vitesseY;
        } else {
            vies--;
            if (!vies) {
                alert("JEU PERDU !");
                document.location.reload();
            }
            else {
                positionX = canvaJeu.width / 2;
                positionY = canvaJeu.height - 30;
                vitesseX = 3;
                vitesseY = -3;
                raquetteX = (canvaJeu.width - raquetteW) / 2;
            }
        }
    }

    // Si la touche droite est enfoncée, la raquette se déplacera de sept pixels vers la droite
    // idem pour la gauche
    // On vérifie aussi les colissions droite et gauche avec les if intérieurs
    if (droiteAppui) {
        raquetteX += 7;
        if (raquetteX + raquetteW > canvaJeu.width) {
            raquetteX = canvaJeu.width - raquetteW;
        }
    } else if (gaucheAppui) {
        raquetteX -= 7;
        if (raquetteX < 0) {
            raquetteX = 0;
        }
    }

    requestAnimationFrame(dessiner); // La fonction dessiner est exécutée à l'infini
}

dessiner();