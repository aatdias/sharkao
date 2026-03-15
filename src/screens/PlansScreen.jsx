import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { getOfferings, purchasePackage } from '../services/purchaseService';

const PlansScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState([]);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const availablePackages = await getOfferings();
      setPackages(availablePackages);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (pack) => {
    setLoading(true);
    const success = await purchasePackage(pack);
    setLoading(false);
    
    if (success) {
      Alert.alert('Sucesso!', 'Seu plano premium foi ativado.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Erro', 'Não foi possível completar a compra.');
    }
  };

  const renderPlan = ({ item }) => (
    <View style={styles.planCard}>
      <Text style={styles.planTitle}>{item.product.title}</Text>
      <Text style={styles.planDescription}>{item.product.description}</Text>
      <Text style={styles.planPrice}>{item.product.priceString}</Text>
      
      <TouchableOpacity 
        style={styles.purchaseButton} 
        onPress={() => handlePurchase(item)}
      >
        <Text style={styles.purchaseButtonText}>Assinar Agora</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Planos Premium</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00D2FF" style={styles.loader} />
      ) : (
        <FlatList
          data={packages}
          renderItem={renderPlan}
          keyExtractor={(item) => item.identifier}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhum plano disponível no momento.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    color: '#00D2FF',
    fontSize: 18,
    marginRight: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loader: {
    flex: 1,
  },
  list: {
    padding: 20,
  },
  planCard: {
    backgroundColor: '#1A1A2E',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#303040',
  },
  planTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  planDescription: {
    fontSize: 16,
    color: '#A0A0B0',
    marginBottom: 15,
  },
  planPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#00D2FF',
    marginBottom: 20,
  },
  purchaseButton: {
    backgroundColor: '#00D2FF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  purchaseButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#606070',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 50,
  },
});

export default PlansScreen;
