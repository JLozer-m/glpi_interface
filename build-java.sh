#!/bin/bash

# Script d'automatisation pour compiler ton code Java bridge
echo "🔨 Compilation de la logique Java..."

# Création du dossier de destination s'il n'existe pas
mkdir -p src-java

# Compilation de tous les fichiers du package
javac -d ./src-java src-java/com/glpi/bridge/*.java

if [ $? -eq 0 ]; then
    echo "✅ Java compilé avec succès ! Ton interface peut maintenant l'utiliser."
else
    echo "❌ Erreur lors de la compilation Java. Vérifie ton code."
fi
