import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

const images = [
  "https://media.timeout.com/images/101679807/image.jpg",
  "https://assets.londonist.com/uploads/2024/10/i875/christmas-2024-london-family-theatre-shows-snowman.jpg",
  "https://www.westendtheatre.com/wp-content/uploads/2023/06/A-Strange-Loop-Barbican-Theatre.-Photo-by-Marc-Brenner.jpg",
];

export default function ShowCarousel() {
  return (
    <Swiper slidesPerView={1} loop={true}>
      {images.map((src, index) => (
        <SwiperSlide key={index}>
          <img src={src} alt={`Show ${index + 1}`} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
