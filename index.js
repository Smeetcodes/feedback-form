const API_URL = "https://crudcrud.com/api/e4e98fe6017141d9a5730ab0ed8ba35b/feedback";

const form = document.getElementById('feedbackForm');
const message = document.getElementById('message');
const feedbackList = document.getElementById('feedbackList');

const starCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
let feedbacks = [];
let editId = null;

function updateDisplay() {
  for (let i = 1; i <= 5; i++) {
    document.getElementById('count' + i).textContent = starCounts[i];
  }
}

function renderFeedback() {
  feedbackList.innerHTML = '';
  if (feedbacks.length === 0) {
    feedbackList.innerHTML = '<p>No feedback yet.</p>';
    return;
  }

  feedbacks.forEach((fb) => {
    const div = document.createElement('div');
    div.classList.add('feedback-item');
    div.innerHTML = `
      <span class="feedback-name">${fb.name}</span>
      <span class="stars">${'★'.repeat(fb.rating)}</span>
      <button class="delete-btn" onclick="deleteFeedback('${fb._id}')">Delete</button>
      <button class="edit-btn" onclick="editFeedback('${fb._id}')">Edit</button>
    `;
    feedbackList.appendChild(div);
  });
}

async function fetchFeedbacks() {
  try {
    const res = await axios.get(API_URL);
    feedbacks = res.data;
    for (let i = 1; i <= 5; i++) starCounts[i] = 0;
    feedbacks.forEach(fb => starCounts[fb.rating]++);
    updateDisplay();
    renderFeedback();
  } catch (err) {
    console.error("Error fetching feedbacks:", err);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const rating = form.rating.value;

  if (!name || !rating) {
    alert('Please fill all fields.');
    return;
  }

  const feedbackData = { name, rating: Number(rating) };

  try {
    if (editId) {
      const oldFb = feedbacks.find(fb => fb._id === editId);
      await axios.delete(`${API_URL}/${editId}`);
      starCounts[oldFb.rating]--;
      await axios.post(API_URL, feedbackData);
      message.textContent = `Updated feedback from ${name}.`;
      editId = null;
    } else {
      await axios.post(API_URL, feedbackData);
      message.textContent = `${name} rated ${rating} star${rating > 1 ? 's' : ''}!`;
    }

    form.reset();
    await fetchFeedbacks();
  } catch (err) {
    console.error("Error submitting feedback:", err);
  }
});

window.deleteFeedback = async function(id) {
  try {
    const fb = feedbacks.find(f => f._id === id);
    await axios.delete(`${API_URL}/${id}`);
    starCounts[fb.rating]--;
    await fetchFeedbacks();
  } catch (err) {
    console.error("Error deleting feedback:", err);
  }
};

window.editFeedback = function(id) {
  const fb = feedbacks.find(f => f._id === id);
  form.name.value = fb.name;
  form.rating.value = fb.rating;
  editId = id;
  message.textContent = `Editing feedback from ${fb.name}...`;
};

fetchFeedbacks();
