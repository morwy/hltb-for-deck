import { normalize, titleMatchDistance } from '../src/utils';

describe('Other functions', () => {
    test('normalize() should make string lowercase', () => {
        expect(normalize('Far Cry')).toBe('far cry');
        expect(normalize('Café International')).toBe('café international');
    });
    test('normalize() should trim the string', () => {
        expect(normalize('  Far Cry ')).toBe('far cry');
    });
    test('normalize() should allow non-latin characters', () => {
        expect(normalize('יום פתוח (Open Day)')).toBe('יום פתוח open day');
        expect(normalize('AL QMRAH RESTAURANT - مطبخ القمرة')).toBe(
            'al qmrah restaurant مطبخ القمرة'
        );
        expect(normalize('Симулятор Прыгания по Гаражам')).toBe(
            'симулятор прыгания по гаражам'
        );
        expect(
            normalize('ポーラー エクスプローラー: 北極への VR そり遊び')
        ).toBe('ポーラー エクスプローラー 北極への vr そり遊び');
        expect(normalize('苍白花树繁茂之时Blood Flowers')).toBe(
            '苍白花树繁茂之时blood flowers'
        );
    });
    test('normalize() should remove very special characters', () => {
        expect(normalize('WORLD END ECONOMiCA episode.01')).toBe(
            'world end economica episode 01'
        );
        expect(normalize('NieR:Automata™')).toBe('nier automata');
        expect(normalize('Never Alone (Kisima Ingitchuna)')).toBe(
            'never alone kisima ingitchuna'
        );
    });
});

describe('titleMatchDistance', () => {
    test('rejects other games returned for Beyond The Mist', () => {
        const title = normalize('Beyond The Mist');
        expect(
            titleMatchDistance(
                title,
                normalize('Xuan-Yuan Sword: Mists Beyond the Mountains')
            )
        ).toBe(Infinity);
        expect(
            titleMatchDistance(title, normalize('Beyond The Mist: Beginnings'))
        ).toBe(Infinity);
    });

    test('allows minor spelling differences and keeps numbered sequels distinct', () => {
        expect(titleMatchDistance('colors of magic', 'colours of magic')).toBe(
            1
        );
        expect(titleMatchDistance('half life 2', 'half life 3')).toBe(Infinity);
    });
});
