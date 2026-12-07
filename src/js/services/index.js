import { ItemService } from "./item-service.js";
import { endpoints } from "../api/endpoints.js";

export const coursesService = new ItemService(endpoints.courses);
export const categoriesService = new ItemService(endpoints.categories);
export const instructorsService = new ItemService(endpoints.instructors);
export const reviewsService = new ItemService(endpoints.reviews);
export const enrollmentsService = new ItemService(endpoints.enrollments);
