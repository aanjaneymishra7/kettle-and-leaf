# The six tests in plain English

Paste one of these into a TestPilot test as its instructions. TestPilot's AI turns each one into steps, so this format needs AI turned on for your TestPilot server. Text in quotes is checked exactly; the rest is read the way a person would read it.

**Browse a category from the home page**
Open the home page and click the "Chai" link. The address should contain "cat=chai" and the page should show "2 teas".

**Show only green teas that are in stock**
Go to the shop. Tick "Green": the page should show "4 teas". Then tick "In stock only": the page should show "3 teas" and "Sikkim Temi Green".

**Search teas by flavour**
Go to the shop, type "rose" into the "Search teas" box and click "Search". The page should show "1 tea matching" and "Rose Cardamom Green".

**Apply a coupon in the cart**
Open the Masala Chai Blend page and click "Add to cart". The page should show "Added 1 × 100 g to your cart.". Go to the cart, type "CHAI10" in the "Coupon code" box and click "Apply". The page should show "CHAI10 applied" and a total of "₹427".

**Sign-up refuses an email with no domain ending**
Go to the sign-up page. Type "Asha Rao" as the name and "asha@example" as the email, then click "Create account". The page should show "Enter a valid email address.".

**Your account needs a login**
Open the account page. The address should change to one containing "login" and the page should show "Log in". Click "Create an account": the address should contain "signup".
