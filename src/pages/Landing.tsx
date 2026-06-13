import React from 'react';
import './Landing.css'; // Ensure this CSS file exists and is linked

const Landing = () => {
    return (
        <div>
            {/* Navbar */}
            <nav className="navbar">
                <div className="container">
                    <a href="#home" className="logo">Marche du Fermier</a>
                    <ul className="nav-links">
                        <li><a href="#home">Home</a></li>
                        <li><a href="#about-us">About Us</a></li>
                        <li><a href="#recipes">Recipes</a></li>
                        <li><a href="#calendar">Calendar</a></li>
                        <li><a href="#nutri-e-wall">Nutri E-wall</a></li> {/* New link added here */}
                        <li><a href="#portal">Portal</a></li>
                    </ul>
                </div>
            </nav>

            {/* Home/Hero Section */}
            <section id="home" className="hero-section">
                <div className="container">
                    <h1>Welcome to Marche du Fermier!</h1>
                    <p>Your local hub for fresh produce, community events, and sustainable living.</p>
                </div>
            </section>

            {/* About Us Section */}
            <section id="about-us">
                <div className="container">
                    <h2>About Us</h2>
                    <p>
                        Marche du Fermier connects local farmers directly with the community,
                        offering fresh, organic produce and handcrafted goods. We believe in
                        supporting local economies and promoting healthy, sustainable lifestyles.
                    </p>
                    <p>
                        Learn more about our mission, our dedicated farmers, and the positive impact
                        we're making together.
                    </p>
                </div>
            </section>

            {/* Recipes Section */}
            <section id="recipes">
                <div className="container">
                    <h2>Recipes</h2>
                    <p>
                        Explore delicious and easy-to-make recipes featuring seasonal ingredients
                        from our market. From farm-to-table dinners to fresh salads, find inspiration
                        for your next meal.
                    </p>
                    <ul>
                        <li>Seasonal Vegetable Stir-fry</li>
                        <li>Fresh Berry Parfait</li>
                        <li>Hearty Lentil Soup</li>
                    </ul>
                    <p>Check back often for new culinary delights!</p>
                </div>
            </section>

            {/* Calendar Section */}
            <section id="calendar">
                <div className="container">
                    <h2>Calendar</h2>
                    <p>
                        Stay up-to-date with market dates, special events, workshops, and community
                        gatherings. Never miss a chance to connect with your local farmers!
                    </p>
                    <ul>
                        <li>Every Saturday: Weekly Farmers Market</li>
                        <li>First Sunday of Month: Cooking Class</li>
                        <li>Seasonal Festivals and Harvest Events</li>
                    </ul>
                    <p>We look forward to seeing you!</p>
                </div>
            </section>

            {/* Marche Nutri E-wall Section - NEW! */}
            <section id="nutri-e-wall">
                <div className="container">
                    <h2>Marche Nutri E-wall</h2>
                    <p>
                        Discover healthy eating tips, seasonal produce guides, and nutritional information
                        from our local farmers and community experts. Stay informed and inspired!
                    </p>
                    <p>
                        Our Nutri E-wall features articles, infographics, and advice to help you
                        make the most of your fresh, local ingredients.
                    </p>
                </div>
            </section>


            {/* Portal Section */}
            <section id="portal">
                <div className="container">
                    <h2>Portal</h2>
                    <p>
                        Whether you're a farmer looking to manage your stall or a customer
                        ready to place an order, our portal provides easy access to your account.
                    </p>
                    <div className="portal-links">
                        <a href="/farmer-login" className="portal-button">Farmer Login</a>
                        <a href="/customer-login" className="portal-button">Customer Login</a>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="container">
                    <p>&copy; {new Date().getFullYear()} Marche du Fermier. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
