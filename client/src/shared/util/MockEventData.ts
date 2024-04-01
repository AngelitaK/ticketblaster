import { faker } from '@faker-js/faker';
import { EventData } from "~types/data";

export const generateEventData = (size: number) => {
    const eventData: EventData[] = [];

    for (let i = 0; i < size; i++) {
        let title = faker.lorem.words(3);
        title = title.charAt(0).toUpperCase() + title.slice(1);
        eventData.push({
            event_id: faker.string.uuid(),
            event_name: title,
            event_details: faker.lorem.sentences(3),
            event_datetime: faker.date.recent().toISOString(),
            event_location: faker.location.streetAddress(),
            event_ticket_price: faker.number.int({ min: 10, max: 1000})
        });
    }

    return eventData;
}
