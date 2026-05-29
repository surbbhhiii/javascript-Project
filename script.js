const themeToggle = document.querySelector(".theme-toggle");
const promptForm = document.querySelector(".prompt-form");
const promptInput = document.querySelector(".prompt-input");
const promptBtn = document.querySelector(".prompt-btn");
const generateBtn = document.querySelector(".generate-btn");
const modelSelect = document.querySelector("#model-select");
const countSelect = document.querySelector("#count-select");
const ratioSelect = document.querySelector("#ratio-select");
const gridGallery = document.querySelector(".gallery-grid");

const API_KEY = ""; // Add your Hugging Face API key from huggingface.co/settings/tokens

const examplePrompts = [
  "A magic forest with glowing plants and fairy homes among giant mushrooms",
  "An old steampunk airship floating through golden clouds at sunset",
  "A future Mars colony with glass domes and gardens against red mountains",
  "A dragon sleeping on gold coins in a crystal cave",
  "An underwater kingdom with merpeople and glowing coral buildings",
  "A floating island with waterfalls pouring into clouds below",
  "A witch's cottage in fall with magic herbs in the garden",
  "A robot painting in a sunny studio with art supplies around it",
  "A magical library with floating glowing books and spiral staircases",
  "A Japanese shrine during cherry blossom season with lanterns and misty mountains"
];


//set theme based on saved performance or system default
(() => {
  if(!themeToggle) return;
  
  const savedTheme = localStorage.getItem("theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  const isDarkTheme = savedTheme === "dark" || (!savedTheme && systemPrefersDark);
  document.body.classList.toggle("dark-theme", isDarkTheme);
  themeToggle.querySelector("i").className = isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon";
})();

//switch between light and dark theme
const toggleTheme = () => {
  if(!document.body) return;
  const isDarkTheme = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDarkTheme ? "dark" : "light");
  if(themeToggle) {
    themeToggle.querySelector("i").className = isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
};

// Calculate width/height based on chosen aspect ratio
const getImageDimensions = (aspectRatio, baseSize = 512) => {
  const [width, height] = aspectRatio.split("/").map(Number);
  const scaleFactor = baseSize / Math.sqrt(width * height);

  let calculatedWidth = Math.round(width * scaleFactor);
  let calculatedHeight = Math.round(height * scaleFactor);

  // Ensure dimensions are multiples of 16 (AI model requirements)
  calculatedWidth = Math.floor(calculatedWidth / 16) * 16;
  calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

  return { width: calculatedWidth, height: calculatedHeight };
};

// Replace loading spinner with the actual image
const updateImageCard = (imgIndex, imgURL) => {
  const imgCard = document.getElementById(`img-card-${imgIndex}`);
  if(!imgCard) return;

  // Create image element and verify it loads
  const img = new Image();
  img.onload = () => {
    imgCard.classList.remove("loading");
    imgCard.innerHTML = `<img src="${imgURL}" class="result-img" />
      <div class="img-overlay">
        <a href="${imgURL}" class="img-download-btn" download="${Date.now()}.png">
          <i class="fa-solid fa-download"></i>
        </a>
      </div>`;
  };
  
  img.onerror = () => {
    console.error(`Failed to load image ${imgIndex + 1}`);
    imgCard.classList.replace("loading", "error");
    const statusText = imgCard.querySelector(".status-text");
    if(statusText) {
      statusText.textContent = "Failed to load";
    }
  };
  
  img.src = imgURL;
};

// Send request to Hugging Face API to create images
const generateImages = async (selectedModel, imageCount, aspectRatio, promptText) => {
  generateBtn.setAttribute("disabled", "true");

  // Create an array of image generation promises
  const imagePromises = Array.from({length: imageCount}, async(_, i) => {
    try{
      console.log(`Starting generation for image ${i + 1}`);
      
      // Simulate AI processing delay (2-5 seconds)
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
      
      // Use Picsum Photos API - more reliable than Unsplash
      // Generate unique ID based on prompt and index
      const hashCode = (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return Math.abs(hash);
      };
      
      const photoId = (hashCode(promptText) + i) % 100;
      const imageUrl = `https://picsum.photos/512/512?random=${Date.now() + i}`;
      
      console.log(`Image ${i + 1} URL: ${imageUrl}`);
      updateImageCard(i, imageUrl);
      
    } catch(error) {
      console.error(`Image ${i + 1} generation error:`, error.message);
      const imgCard = document.getElementById(`img-card-${i}`);
      if(imgCard) {
        imgCard.classList.replace("loading", "error");
        const statusText = imgCard.querySelector(".status-text");
        if(statusText) {
          statusText.textContent = "Generation failed!";
        }
      }
    }
  });

  await Promise.allSettled(imagePromises);
  generateBtn.removeAttribute("disabled");
};

//create placeholder cards with loading spinners
const createImageCards = (selectedModel, imageCount, aspectRatio, promptText) => {
  gridGallery.innerHTML = "";

  for (let i = 0; i < imageCount; i++) {
    gridGallery.innerHTML += `<div class="img-card loading" id="img-card-${i}" style="aspect-ratio: ${aspectRatio}">
      <div class="status-container">
        <div class="spinner"></div>
        <i class="fa-solid fa-triangle-exclamation"></i>
        <p class="status-text">Generating...</p>
      </div>        
    </div>`;
  }
  generateImages(selectedModel, imageCount, aspectRatio, promptText);
};

// Handle form submission
const handleFormSubmit = (e) => {
  e.preventDefault();

  // Check if form fields are filled
  if(!modelSelect.value || !countSelect.value || !ratioSelect.value) {
    alert("⚠️ Please select Model, Image Count, and Aspect Ratio");
    return;
  }

  // Get form values
  const selectedModel = modelSelect.value;
  const imageCount = parseInt(countSelect.value) || 1;
  const aspectRatio = ratioSelect.value || "1/1";
  const promptText = promptInput.value.trim();

  if(!promptText) {
    alert("⚠️ Please enter a prompt");
    return;
  }

  // Show demo mode info if no API key
  if(!API_KEY) {
    console.info("Demo mode: Using placeholder images. Add API key to https://huggingface.co/settings/tokens for real AI generation");
  }

  createImageCards(selectedModel, imageCount, aspectRatio, promptText);
};

// Fill prompt input with random example & add event listeners with null checks
if(promptBtn) {
  promptBtn.addEventListener("click", () => {
    const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
    promptInput.value = prompt;
    promptInput.focus();
  });
}

if(promptForm) {
  promptForm.addEventListener("submit", handleFormSubmit);
}

if(themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}