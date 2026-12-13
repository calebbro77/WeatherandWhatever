// =============================================================================
// Activities: "Things to do" ideas for each weather mood
// -----------------------------------------------------------------------------
// Keys match the moods from server/src/services/classify.js.
// place: 'in' (indoors) or 'out' (outdoors)
// =============================================================================

const a = (title, detail, place) => ({ title, detail, place });

export const ACTIVITIES = {
  sunny: [
    a('Picnic in the park', 'Pack the pasta salad and claim a patch of grass.', 'out'),
    a('Golden-hour photo walk', 'Shadows are long and everything glows an hour before sunset.', 'out'),
    a('Find a new viewpoint', 'Pick the highest spot within an hour and go see it.', 'out'),
    a('Bike somewhere new', 'Choose a neighbourhood you have never ridden through.', 'out'),
    a('Outdoor sketching', 'Ten-minute drawings of whatever is in front of you.', 'out'),
    a('Farmers market run', 'Buy one thing you have never cooked with.', 'out'),
    a('Frisbee or catch', 'Low effort, high fun, any number of people.', 'out'),
  ],
  hot: [
    a('Find some water', 'Beach, lake, pool or sprinkler: anything wet counts.', 'out'),
    a('Make ice pops', 'Blend fruit, pour into cups, freeze with a spoon in each.', 'in'),
    a('Early-morning walk', 'Beat the heat and have the streets to yourself.', 'out'),
    a('Museum afternoon', 'Air conditioning plus something interesting to look at.', 'in'),
    a('Night swim or night walk', 'Wait for sunset and the city cools right down.', 'out'),
    a('Cold-brew experiment', 'Steep coffee or tea overnight in the fridge.', 'in'),
  ],
  rainy: [
    a('Blanket fort', 'Chairs, sheets, fairy lights. No age limit.', 'in'),
    a('Puddle walk', 'Rain jacket on, headphones in, take the long way.', 'out'),
    a('Start a jigsaw', 'Leave it on the table and chip away all day.', 'in'),
    a('Library or bookshop crawl', 'Come home with one book you would never normally pick.', 'in'),
    a('Cook something slow', 'Rainy days are made for a stew that takes hours.', 'in'),
    a('Window-seat playlist', 'Put on the rainy playlist below and just watch the rain.', 'in'),
    a('Movie marathon', 'Pick a director and watch three of their films in order.', 'in'),
  ],
  stormy: [
    a('Storm watching', 'Find a safe window with a big view of the sky.', 'in'),
    a('Board game night', 'The one with the longest rulebook.', 'in'),
    a('Candlelit dinner', 'Lights off, candles on, even if the power stays.', 'in'),
    a('Ghost stories', 'Thunder makes them twice as good.', 'in'),
    a('Charge everything', 'Phones, power banks, torches: be the prepared one.', 'in'),
    a('Write a letter', 'An actual paper one, to someone who will not expect it.', 'in'),
  ],
  snowy: [
    a('Build a snow creature', 'Snowman, snow dragon, snow anything.', 'out'),
    a('Hot chocolate crawl', 'Rate every café within walking distance.', 'out'),
    a('Fresh-snow photo walk', 'Go early, before anyone else has stepped in it.', 'out'),
    a('Sledding', 'Any hill, any tray, any lid.', 'out'),
    a('Bake bread', 'A warm oven and a kitchen that smells amazing.', 'in'),
    a('Snow angels', 'Lie down, flap, admire your work.', 'out'),
  ],
  cold: [
    a('Brisk walk, then soup', 'Earn it: thirty minutes out, a big bowl in.', 'out'),
    a('Learn a card trick', 'Something to show off at the next dinner.', 'in'),
    a('Knit or crochet a square', 'Plenty of beginner videos online; one square is a win.', 'in'),
    a('Sauna or hot bath', 'Warm right through to the bones.', 'in'),
    a('Cozy café work session', 'Bring a laptop or a notebook and stay a while.', 'in'),
    a('Plan a summer trip', 'Daydreaming about warmth counts as an activity.', 'in'),
  ],
  cloudy: [
    a('Long city walk', 'No harsh sun, no squinting. Ideal walking weather.', 'out'),
    a('Thrift store hunt', 'Set a budget of ten and find the weirdest thing.', 'in'),
    a('Try a new recipe', 'Pick one from the list below you have never made.', 'in'),
    a('Gallery hop', 'Small local galleries are often free.', 'in'),
    a('Cloud spotting', 'Lie back and name the shapes.', 'out'),
    a('Declutter one drawer', 'Small, satisfying, done in twenty minutes.', 'in'),
  ],
  mild: [
    a('Hike a local trail', 'Perfect temperature for going a bit further than usual.', 'out'),
    a('Plant something', 'Herbs on a windowsill count.', 'out'),
    a('Outdoor café', 'Grab a table outside and people-watch.', 'out'),
    a('Pickup game', 'Basketball, football, whatever the park has.', 'out'),
    a('Explore a new neighbourhood', 'Pick a random spot on the map and wander.', 'out'),
    a('Open-window cleaning', 'Fresh air makes chores way less bad.', 'in'),
  ],
  windy: [
    a('Fly a kite', 'Finally, the right weather for it.', 'out'),
    a('Coastal or ridge walk', 'Dramatic skies and wild hair guaranteed.', 'out'),
    a('Paper plane contest', 'Fold five designs and test them outside.', 'out'),
    a('Leaf-pile jumping', 'Best when autumn has done its thing.', 'out'),
    a('Cozy reading nook', 'Listen to the wind while you read.', 'in'),
    a('Bake an apple crumble', 'Windy days call for warm desserts.', 'in'),
  ],
};
