import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    SafeAreaView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function DietScreen({ navigation }) {
    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Plano Alimentar</Text>
                <View style={{ width: 40 }} /> {/* Spacer for centering */}
            </View>

            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                
                {/* Intro/Info */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoEmoji}>🥗</Text>
                    <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>Sua Dieta Atual</Text>
                        <Text style={styles.infoSub}>Siga as opções abaixo para alcançar seus resultados.</Text>
                    </View>
                </View>

                {/* Refeição 1: Café da Manhã */}
                <View style={styles.mealSection}>
                    <View style={styles.mealHeader}>
                        <Text style={styles.mealTitle}>Refeição 1</Text>
                        <Text style={styles.mealTime}>Café da Manhã</Text>
                    </View>
                    <Text style={styles.mealInstruction}>Escolha uma das opções abaixo:</Text>
                    
                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 1</Text>
                        <Text style={styles.foodItem}>• 1 unidade (50g) de pão francês</Text>
                        <Text style={styles.foodItem}>• 2 ovos de galinha (100g)</Text>
                        <Text style={styles.foodItem}>• 1 colher de sopa (30g) de requeijão light</Text>
                        <Text style={styles.foodItem}>• 1 xícara (200ml) de café coado</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~330 kcal | 19g Prot | 31g Carb | 15g Gord</Text>
                        </View>
                    </View>

                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 2</Text>
                        <Text style={styles.foodItem}>• 1 pote (170g) de iogurte natural</Text>
                        <Text style={styles.foodItem}>• 3 colheres de sopa (45g) de aveia em flocos</Text>
                        <Text style={styles.foodItem}>• 1 unidade média (130g) de maçã</Text>
                        <Text style={styles.foodItem}>• 1 unidade grande (55g) de banana</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~390 kcal | 12g Prot | 69g Carb | 8g Gord</Text>
                        </View>
                    </View>

                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 3</Text>
                        <Text style={styles.foodItem}>• 3 unidades (150g) de ovos mexidos</Text>
                        <Text style={styles.foodItem}>• 1 colher de sopa (30g) de requeijão light</Text>
                        <Text style={styles.foodItem}>• 1 fatia média (150g) de mamão</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~325 kcal | 22g Prot | 18g Carb | 19g Gord</Text>
                        </View>
                    </View>
                </View>

                {/* Refeição 2: Almoço */}
                <View style={styles.mealSection}>
                    <View style={styles.mealHeader}>
                        <Text style={styles.mealTitle}>Refeição 2</Text>
                        <Text style={styles.mealTime}>Almoço</Text>
                    </View>
                    
                    <View style={styles.optionCard}>
                        <Text style={styles.foodItem}><Text style={styles.bold}>Proteína:</Text> 120g de peito de frango grelhado.</Text>
                        <Text style={styles.foodItem}><Text style={styles.bold}>Carboidrato 1:</Text> 3 colheres de sopa cheias (75g) de arroz branco cozido.</Text>
                        <Text style={styles.foodItem}><Text style={styles.bold}>Carboidrato 2:</Text> 3 colheres de sopa cheias (50g) de feijão cozido.</Text>
                        <Text style={styles.foodItem}><Text style={styles.bold}>Vegetais:</Text> Legumes cozidos e/ou salada crua à vontade.</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~360 kcal | 42g Prot | 30g Carb | 4g Gord</Text>
                        </View>
                    </View>
                </View>

                {/* Refeição 3: Lanche */}
                <View style={styles.mealSection}>
                    <View style={styles.mealHeader}>
                        <Text style={styles.mealTitle}>Refeição 3</Text>
                        <Text style={styles.mealTime}>Lanche</Text>
                    </View>
                    <Text style={styles.mealInstruction}>Escolha uma das opções abaixo:</Text>
                    
                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 1</Text>
                        <Text style={styles.foodItem}>• 2 unidades grandes (110g) de banana</Text>
                        <Text style={styles.foodItem}>• 1,5 colher de sopa (22,5g) de aveia em flocos</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~185 kcal | 4g Prot | 41g Carb | 1.5g Gord</Text>
                        </View>
                    </View>

                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 2</Text>
                        <Text style={styles.foodItem}>• 1 fatia (25g) de pão de forma integral</Text>
                        <Text style={styles.foodItem}>• 1 fatia média (20g) de queijo muçarela</Text>
                        <Text style={styles.foodItem}>• 1 unidade (50g) de ovo de galinha</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~195 kcal | 13g Prot | 13g Carb | 11g Gord</Text>
                        </View>
                    </View>
                </View>

                {/* Refeição 4: Jantar */}
                <View style={styles.mealSection}>
                    <View style={styles.mealHeader}>
                        <Text style={styles.mealTitle}>Refeição 4</Text>
                        <Text style={styles.mealTime}>Jantar</Text>
                    </View>
                    <Text style={styles.mealInstruction}>Escolha uma das opções abaixo:</Text>
                    
                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 1 (Prato)</Text>
                        <Text style={styles.foodItem}>• 120g de peito de frango grelhado</Text>
                        <Text style={styles.foodItem}>• 3 colheres de sopa (75g) de arroz branco</Text>
                        <Text style={styles.foodItem}>• 4 colheres de sopa (120g) de batata inglesa cozida</Text>
                        <Text style={styles.foodItem}>• Legumes/salada à vontade</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~390 kcal | 42g Prot | 44g Carb | 4g Gord</Text>
                        </View>
                    </View>

                    <View style={styles.optionCard}>
                        <Text style={styles.optionTitle}>Opção 2 (Sanduíche)</Text>
                        <Text style={styles.foodItem}>• 2 fatias (50g) de pão de forma integral</Text>
                        <Text style={styles.foodItem}>• 75g de peito de frango cozido</Text>
                        <Text style={styles.foodItem}>• 1 fatia média (20g) de queijo muçarela</Text>
                        <Text style={styles.foodItem}>• 2 colheres de sopa rasas (30g) de extrato de tomate/ketchup</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~335 kcal | 33g Prot | 32g Carb | 9g Gord</Text>
                        </View>
                    </View>
                </View>

                {/* Refeição 5: Doce */}
                <View style={styles.mealSection}>
                    <View style={styles.mealHeader}>
                        <Text style={styles.mealTitle}>Refeição 5</Text>
                        <Text style={styles.mealTime}>Doce</Text>
                    </View>
                    
                    <View style={styles.optionCard}>
                        <Text style={styles.foodItem}><Text style={styles.bold}>Item:</Text> 23g de chocolate ao leite.</Text>
                        <Text style={styles.foodItem}><Text style={styles.bold}>Momento:</Text> Pode ser consumido após o almoço ou jantar.</Text>
                        <View style={styles.macroTag}>
                            <Text style={styles.macroText}>~125 kcal | 1.5g Prot | 13g Carb | 8g Gord</Text>
                        </View>
                    </View>
                </View>

                {/* Substituições */}
                <View style={styles.substitutionsSection}>
                    <View style={styles.subHeader}>
                        <Text style={styles.subEmoji}>🔄</Text>
                        <Text style={styles.subTitle}>Principais Substituições</Text>
                    </View>
                    <Text style={styles.subInstruction}>Caso precise variar, utilize estas equivalências comuns na sua dieta:</Text>
                    
                    <View style={styles.subCard}>
                        <Text style={styles.subItem}><Text style={styles.bold}>Arroz (75g):</Text> 75g de macarrão cozido ou 120g de batata inglesa assada.</Text>
                        <View style={styles.divider} />
                        <Text style={styles.subItem}><Text style={styles.bold}>Frango (120g):</Text> 90g de patinho grelhado ou 110g de filé de peixe.</Text>
                        <View style={styles.divider} />
                        <Text style={styles.subItem}><Text style={styles.bold}>Chocolate (23g):</Text> 38g de doce de leite ou 23g de Nutella.</Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0D0D1A',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1A1A2E',
    },
    backButton: {
        width: 40,
        height: 40,
        backgroundColor: '#1A1A2E',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    backIcon: {
        color: '#fff',
        fontSize: 24,
        lineHeight: 28,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    container: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: '#1565C022',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#1565C0',
        marginBottom: 24,
        alignItems: 'center',
    },
    infoEmoji: {
        fontSize: 32,
        marginRight: 12,
    },
    infoTextContainer: {
        flex: 1,
    },
    infoTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    infoSub: {
        color: '#ccc',
        fontSize: 13,
        lineHeight: 18,
    },
    mealSection: {
        marginBottom: 24,
    },
    mealHeader: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: 8,
    },
    mealTitle: {
        color: '#BB86FC',
        fontSize: 14,
        fontWeight: 'bold',
        marginRight: 8,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    mealTime: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    mealInstruction: {
        color: '#888',
        fontSize: 13,
        marginBottom: 12,
    },
    optionCard: {
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    optionTitle: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    foodItem: {
        color: '#ddd',
        fontSize: 14,
        lineHeight: 22,
        marginBottom: 4,
    },
    bold: {
        fontWeight: 'bold',
        color: '#fff',
    },
    substitutionsSection: {
        marginTop: 8,
        marginBottom: 24,
        backgroundColor: '#1A1A2E',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FF6F00',
    },
    subHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    subEmoji: {
        fontSize: 20,
        marginRight: 8,
    },
    subTitle: {
        color: '#FF6F00',
        fontSize: 16,
        fontWeight: 'bold',
    },
    subInstruction: {
        color: '#aaa',
        fontSize: 13,
        marginBottom: 16,
    },
    subCard: {
        backgroundColor: '#0D0D1A',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    subItem: {
        color: '#ddd',
        fontSize: 14,
        lineHeight: 20,
    },
    divider: {
        height: 1,
        backgroundColor: '#2A2A40',
        marginVertical: 12,
    },
    macroTag: {
        marginTop: 12,
        backgroundColor: '#BB86FC22',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: '#BB86FC55',
    },
    macroText: {
        color: '#BB86FC',
        fontSize: 12,
        fontWeight: 'bold',
    },
});
