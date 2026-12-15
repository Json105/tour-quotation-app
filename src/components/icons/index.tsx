import { Icon } from "@chakra-ui/react";
import {
  MdLocationOn,
  MdRestaurant,
  MdHotel,
  MdDirectionsCar,
} from "react-icons/md";

export const LocationIcon = (props: any) => (
  <Icon as={MdLocationOn} {...props} />
);
export const RestaurantIcon = (props: any) => (
  <Icon as={MdRestaurant} {...props} />
);
export const HotelIcon = (props: any) => <Icon as={MdHotel} {...props} />;
export const CarIcon = (props: any) => <Icon as={MdDirectionsCar} {...props} />;
