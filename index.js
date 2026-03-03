const gameColors = ["red", "green", "yellow", "blue"];
let gamePattern = [];
let userPattern = [];
let level = 0;
let score = 0;
let highScore = 0;
let isPlayingSequence = false;
let started = false;
let stepdelay = 700;    
let newToken = 0;
let time = 3;
let intervalID;

const startAndrestartSound = new Audio("sounds/startAndrestart.mp3");
const countDownSound = new Audio("sounds/countdown.mp3");

// Load high score
highScore = Number(localStorage.getItem("highScore")) || 0;
$("#HS").text(highScore);

$(".countdown").addClass("hidden");

// Start / Restart
$("#btn").on("click", function(){     

  $("#btn").prop("disabled", true);
  $(".countdown").addClass("hidden");

  newToken++;
  startOver();
  
  startAndrestartSound.pause();
  startAndrestartSound.currentTime = 0;
  startAndrestartSound.play();

  startButtonFlash(); 

  started = true;
  $("#btn").addClass("restart").removeClass("start").text("Restart"); 

  setTimeout(() => {
    nextSequence();
    $("#btn").prop("disabled", false);
  },300);
});

// Generate next sequence
function nextSequence(){
  const oldToken = newToken;
  isPlayingSequence = true;           
  let i = 0;

  level++;
  UpdateScore();
  stepdelay = Math.max(300, 700 - (level-1) * 25);
  userPattern = [];

  const selectedColor = gameColors[Math.floor(Math.random()*gameColors.length)];
  gamePattern.push(selectedColor);

  $("h1").text("Level " + level + " - Watch!");

  function playStep(){                       
    if(oldToken !== newToken) return;

    if(i === gamePattern.length){
      isPlayingSequence = false;
      $("h1").text("Level " + level + " - Your Turn!");

      setTimeout(() => {
        $(".countdown").removeClass("hidden");
        countDown();
      },400);
      return;
    }

    const color = gamePattern[i];
    $("#" + color).fadeOut(150).fadeIn(150);
    sound(color);
    i++;  

    setTimeout(() => {
      if(oldToken !== newToken) return;    
      playStep();
    },stepdelay);
  }

  setTimeout(() => {
    if(oldToken !== newToken) return;
    playStep();   
  },600);
}

// Button click
$(".btn").on("click", function(){    
  if(!started) return;
  if(isPlayingSequence) return;

  const buttonID = $(this).attr("id");
  userPattern.push(buttonID);
   
  animatePress(buttonID);
  sound(buttonID);
  checkAnswer(userPattern.length-1);                  
});

// Check answer
function checkAnswer(currentIndex){
  if(gamePattern[currentIndex] === userPattern[currentIndex]){

    if(gamePattern.length === userPattern.length){
      clearInterval(intervalID);
      countDownSound.pause();
      countDownSound.currentTime = 0;

      setTimeout(() => {
        $(".countdown").addClass("hidden");
      },200);

      score++;
      isPlayingSequence = true;

      const oldToken = newToken;
    
      setTimeout(() => {
        if(oldToken !== newToken) return;

        $("h1").text("Level " + level + " - Completed!");
        $("body").addClass("level-up"); 
        UpdateScore();

        setTimeout(() => {
          if(oldToken !== newToken) return;
          $("body").removeClass("level-up");
        },250);

        setTimeout(() => { 
          if(oldToken !== newToken) return;
          nextSequence();
        },1000);

      },500);
    }
    else{
      countDown();
    }
  }
  else{
    clearInterval(intervalID);
    countDownSound.pause();
    countDownSound.currentTime = 0;

    $(".countdown").addClass("hidden");
    started = false;
    $("#btn").prop("disabled", false);

    gameOver(userPattern[currentIndex]);
  }
}

// Clean Game Over (NO overlay / NO animation)
function gameOver(colorname){

  if(colorname){
    $("#" + colorname).addClass("wrong-press");
    setTimeout(() => {
      $("#" + colorname).removeClass("wrong-press");
    },300);
  }

  sound("wrong");

  $("body").addClass("game-over");
  setTimeout(() => {
    $("body").removeClass("game-over");
  },300);

  updateHighScore(Math.max(0, score));
  newToken++;

  $("h1").text("Game Over! Press Restart to Play Again");

  setTimeout(() => {
    startOver();
  },500);
}

// Effects
function animatePress(buttonID){
  $("#" + buttonID).addClass("pressed");
  setTimeout(() => {
    $("#" + buttonID).removeClass("pressed");
  },100);
}

let playSound = {
  red : new Audio("sounds/red.mp3"),
  blue : new Audio("sounds/blue.mp3"),
  yellow: new Audio("sounds/yellow.mp3"),
  green : new Audio("sounds/green.mp3"),
  wrong : new Audio("sounds/wrong.mp3")
};

function sound(name){
  playSound[name].pause();
  playSound[name].currentTime = 0;
  playSound[name].play();
}

function startOver(){
  clearInterval(intervalID);

  started = false;
  isPlayingSequence = false;

  gamePattern = [];
  userPattern = [];

  level = 0;
  score = 0;
  UpdateScore();
}

function UpdateScore(){
  $("#S").text(score);
}

function updateHighScore(score){
  if(score > highScore){
    highScore = score;
    localStorage.setItem("highScore",highScore);
    $("#HS").text(highScore);
  }
}

function startButtonFlash(){
  $("#btn").fadeOut(150).fadeIn(150);
}

// Countdown
function countDown(){
  if(isPlayingSequence) return;

  clearInterval(intervalID);
  countDownSound.pause();
  countDownSound.currentTime = 0;

  time = 3;       
  $("#count-number")
    .text(time)
    .removeClass("count-3 count-2 count-1 count-0")
    .addClass("count-3");

  countDownSound.volume = 0.25;
  countDownSound.play();

  intervalID = setInterval(() => {
    time--;

    $("#count-number")
      .text(time)
      .removeClass("count-3 count-2 count-1 count-0")
      .addClass("count-" + time);

    if(time > 0){
      countDownSound.volume = (4 - time) * 0.25;
      countDownSound.currentTime = 0; 
      countDownSound.play();
    }

    if(time <= 0){
      clearInterval(intervalID);
      countDownSound.pause();
      countDownSound.currentTime = 0;

      setTimeout(() => {
        $(".countdown").addClass("hidden");
        gameOver();
      },600);
    }

  },1000);
}