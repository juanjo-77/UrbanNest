export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pine:  { 50:'#eef5f1', 100:'#d7e8de', 300:'#7fae97', 500:'#1f4a3e', 600:'#1a3f35', 700:'#163a30', 900:'#0e2620' },
        gold:  { 100:'#fbecd0', 300:'#edc481', 500:'#e2a33b', 600:'#c98a26', 700:'#a86f1c' },
        clay:  { 400:'#d98768', 500:'#c66a4d', 600:'#ab5439' },
        stone: { 50:'#f9f8f4', 100:'#f1efe7', 200:'#e6e2d6' },
        ink:   { 900:'#1b2420', 700:'#33403a' },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: { nest: '28px' },
    },
  },
  plugins: [],
}
